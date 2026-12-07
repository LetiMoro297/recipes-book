## Context

`recipe-schema` created the tables and left to the import everything SQLite cannot check simply. This change adds the files, the strict checks, the import and the commands. Behaviour: `specs/content-files/spec.md` and `specs/content-import/spec.md`. Motivation: `proposal.md` and ADR 0002 (YAML files in git are the source of truth; the database is rebuilt from them and never edited by hand).

The human writes the files by hand, so the import is the only safety net: a mistake must be reported precisely, all at once, and must never leave the database half-written. The site will later write the same files, so the format and the import must not depend on who wrote them.

Existing pieces used: `createDb`/`defaultDatabasePath` (`src/lib/server/db/index.ts`), `runMigrations`, `scripts/migrate.ts` (run by `node` directly with type stripping, so code reachable from a script uses relative imports with the `.ts` extension, no `$lib` or `$env` aliases and no TypeScript-only syntax such as enums), `tempDir()` for tests, the code lists in `src/lib/content-codes.ts`, `DATABASE_PATH`.

## Goals / Non-Goals

**Goals:**
- Every error the human can make in a file is found by the import, with file and line, in one run.
- The database content is exactly the files' content, or unchanged.
- The import is plain, synchronous server code that the site can reuse later.

**Non-Goals:**
- Any UI or route, a watch mode, partial or incremental import, photo processing (see `proposal.md`).

## Decisions

### D1. YAML parser: the `yaml` package

New runtime dependency **`yaml`** (eemeli/yaml, latest 2.x), in `dependencies` because `npm start` runs the import from source. Purpose: parse the content files as **YAML 1.2** and give the position of every node. Neither the standard library (Node has no YAML parser) nor existing dependencies can do it. Why this one: `parseDocument` with a `LineCounter` returns the document as a tree of nodes with source ranges, so each value, key and list item has a line, and syntax errors and repeated keys come as errors with positions. Rejected: `js-yaml` (its `load` returns plain values with no node positions, so only syntax errors would have lines). YAML 1.2 matters for content: `NO` (Norway) and `no`/`yes`/`on` stay texts instead of becoming booleans.

### D2. Validation by hand over the YAML nodes, no schema library

Each file is validated by walking its `yaml` document (not `toJS()`), so every error is created at the node that is wrong. A small internal reader wraps the nodes with typed accessors (required or optional text, whole number, number, enum value, list, mapping, id reference) that push a `ContentError { path, line?, message }` instead of throwing, and returns the typed value when valid. Unknown fields are reported from the mapping's keys. Why not a schema library (e.g. zod): it validates plain values, so line numbers would need a second mapping from error path to node; the rules here are few and fixed, and a hand-written reader keeps the messages specific (what is wrong, accepted values, how to fix) and adds no dependency.

Messages are English, one per problem, and never stop the walk: a wrong field does not hide the next one.

### D3. Modules and phases

In `src/lib/server/content/` (the module is server-only: it reads files and writes the database); the implementation may split files differently but keeps these responsibilities and the pure/I-O separation:

| Module | Responsibility |
|---|---|
| `paths` | `defaultContentPath()` (`CONTENT_PATH` or `content`) and `defaultPhotosPath()` (`PHOTOS_PATH` or `data/photos`), like `defaultDatabasePath` |
| `read` | the only code that lists and reads the content and photo folders: returns a snapshot (the text of each file with its path and id, the list of photo files) plus the structural errors (bad entry names and extensions, missing files and folders, entries in the wrong place); ignores hidden entries |
| `validate` | pure: snapshot in, `{ content, errors }` out. Validates each file, then the cross-file rules (references, repeated ids and names, photos against ids). `content` is the typed, trimmed data ready to write, present only without errors |
| `write` | `replaceContent(db, content)`: the transaction of D5 |
| `import` | `importContent(db, { contentPath, photosPath })`: read → validate → write; returns `{ ok: true, recipes, ingredients }` or `{ ok: false, errors }`; also formats errors for the terminal |

`scripts/import-content.ts` is a thin wrapper: opens the database from `DATABASE_PATH`, applies the pending migrations, calls `importContent` with the default paths, prints, sets the exit code. Why a pure `validate`: nearly all scenarios are checked on strings in memory, with no database and no folder; only `read`, `write` and the script need real files.

Errors are collected from all files, then sorted by path and line. A file that fails to parse still lets the other files be checked; cross-file checks use whatever is valid (a recipe referencing an ingredient whose file is broken is not reported as "unknown ingredient" when the ingredient file exists, whatever its content: existence of the file decides).

### D4. Rules not obvious from the spec

- **Id**: the pattern is exactly the allowed characters (`a`–`z`, `0`–`9`, `-`, at least one); hyphens in odd places are not rejected. Checked on file names and on list `id` fields.
- **Names unique ignoring case**: compared with `toLowerCase()` after trimming. This is at least as strict as the database index (SQLite `lower()` folds only ASCII), so a write cannot fail on a unique name that the import accepted.
- **Texts** are trimmed; "empty" means empty after trimming. A YAML number, boolean or null where text is expected is an error (the human quotes it); this also catches the unquoted `: ` in a step that YAML reads as a mapping, and the message says so.
- **Numbers**: whole numbers accept `4` and `4.0` but not `2.5`; `quantity` must be finite (`.inf` and `.nan` are YAML numbers). A text such as `1/2` is an error, never silently converted.
- **Optional field written empty** (`description:` with no value, `""`, `[]`): an error, so a blank left by copying the template does not hide a forgotten value. Templates keep optional fields as commented lines to avoid this.
- **Country codes**: the 249 officially assigned alpha-2 codes as a constant list in `src/lib/content-codes.ts` with the other fixed lists, so the UI can use it. `Intl.DisplayNames` is not used: the regions it knows are not exactly the countries and depend on the ICU data of the Node build, so it is not a stable validator.
- **Missing field line**: the line of the mapping's first key (line 1 for an empty-looking file).
- **Photos**: matched by comparing the file name without its last extension with the ids; the extension is compared ignoring case and the stored `photo` is the real file name. The accepted extensions are `.jpg`, `.jpeg`, `.png` and `.webp`; a second photo of the same id is an error whatever its extension (`aglio.jpg` + `aglio.jpeg`).
- **Missing folders**: `recipes/` and `ingredients/` (and the photo folders) may be missing; the content root and the four list files may not. Git cannot keep an empty folder, so the repository keeps `.gitkeep` in the two content folders (hidden files are ignored).

### D5. Import is a full replace in one transaction

After a clean validation, one transaction deletes every row of the twelve content tables in dependency order (recipe children, `recipe`, ingredient children, `ingredient`, `tool`, `unit`, `course`, `ingredient_category`) and inserts the new content (lists, ingredients with their months, origins and allergens, recipes with their tools, lines and steps; positions 0, 1, 2... in the written order; `photo` from the photo found). Any failure rolls back everything. The `__drizzle_migrations` table is never touched. Foreign keys stay enabled, so a bug that writes an inconsistent graph fails and rolls back instead of storing it.

Why replace and not upsert/diff: "the database is rebuilt from the files" is the stated rule; replace makes "exactly the content of the files" true by construction (nothing to compare, nothing stale) and removed files, entries and photos disappear without special cases. The data volume (personal recipes book) makes the cost irrelevant. Trade-off, accepted: a future table that references recipes or ingredients (favourites, meal plans) must tolerate rows being deleted and re-inserted with the same ids; that change must decide it (ids are stable slugs, so references by id survive a replace if the table has no `RESTRICT` towards content, or if it is cleaned by the import).

### D6. Commands and start

- `package.json`: `"content:import": "node scripts/import-content.ts"` and `start` becomes `npm run db:migrate && (node scripts/import-content.ts || echo 'Content import failed: starting with the previous data.') && HOST=${HOST:-127.0.0.1} node build` (the exact shell form may differ, the behaviour is the one of the spec). The import is called through `node` and not `npm run` inside `start` so that a failure prints only its own errors, not npm's failure report.
- The script applies the pending migrations itself, so `npm run content:import` works on a fresh clone with one command; at start they are already applied and that is a no-op. A failing migration in `db:migrate` still stops the start before the import.
- Errors go to the standard error; the success line to the standard output. Exit code 1 on any error. Any failure of the script (validation errors, a missing folder, a locked database) lets the start go on: the app must stay usable with the data it has.
- `npm run dev` does not run the import; the README says to run `npm run content:import` after editing files.

### D7. Initial content and templates

**Initial content delivered by this change.** It is the starting point of `content/`, not a lasting requirement: the human adds recipes and ingredients and edits the lists at will, so nothing in the specs or the tests pins it (D9). The repository starts with these lists, as `id` → `name`, in this order, and with `recipes/` and `ingredients/` empty (a `.gitkeep` each) and no recipe or ingredient:

- `ingredient-categories.yaml`: `carne` Carne · `pesce` Pesce e frutti di mare · `uova` Uova · `latticini` Latticini e formaggi · `verdura` Verdura e ortaggi · `frutta` Frutta · `legumi` Legumi · `cereali` Cereali, pasta e farine · `frutta-secca` Frutta secca e semi · `erbe-e-spezie` Erbe aromatiche e spezie · `oli-e-condimenti` Oli, grassi e condimenti · `zuccheri` Zuccheri e dolcificanti · `altro` Altro.
- `courses.yaml`: `antipasto` Antipasto · `primo` Primo · `secondo` Secondo · `contorno` Contorno · `piatto-unico` Piatto unico · `lievitato` Pane, pizza e lievitati · `preparazione-base` Preparazione di base · `dolce` Dolce.
- `units.yaml`: `g` g · `kg` kg · `ml` ml · `l` l · `cucchiaio` cucchiaio · `cucchiaino` cucchiaino · `tazza` tazza · `bicchiere` bicchiere · `spicchio` spicchio · `pizzico` pizzico · `fetta` fetta · `foglia` foglia · `rametto` rametto · `mazzetto` mazzetto · `noce` noce · `bustina` bustina.
- `tools.yaml`: `forno` Forno · `padella` Padella · `pentola` Pentola · `casseruola` Casseruola · `teglia` Teglia · `frullatore` Frullatore · `frullatore-a-immersione` Frullatore a immersione · `planetaria` Planetaria · `frusta` Frusta · `mattarello` Mattarello · `colapasta` Colapasta · `setaccio` Setaccio · `grattugia` Grattugia · `mortaio` Mortaio · `pentola-a-pressione` Pentola a pressione.

The human agreed the categories; the extra courses `lievitato` and `preparazione-base`, the units and the tools are proposals the human extends by editing the files. Each list file starts with a short comment on the entry format and the order rule. Ids are short (`verdura`, not `verdura-e-ortaggi`) because the human types them in every file.

Templates are plain YAML with comments, in `content/templates/`: required fields active with example values valid for the starter lists, optional fields as commented lines each with an example. Because of D4 (a written-but-empty optional field is an error), copying a template and filling only the active lines must import. The example values use the ids `verdura`, `primo` and `g` of the starter lists. The recipe template references the ingredient `ingrediente-esempio`, and the ingredient template is its matching ingredient, so a test can copy both and import them. Texts in the templates explain: the id rule and file name, required/optional, accepted values (units and courses by pointing to the list files; fixed codes listed), quoting texts that contain `: ` or start with a special character, where the photo goes, how `months` and `origin` work.

### D8. `.prettierignore`

`content/` is added to `.prettierignore`: it is data written by hand (and later by the site), not code, and the format check would otherwise fail on any recipe not laid out as Prettier likes. ESLint does not read YAML.

### D9. Tests

- Unit tests next to the modules. `validate` is tested with in-memory snapshots, one test (or table-driven case) per scenario: the error is asserted by path, line and a distinctive word of the message, not the full text. `read` and the import use real folders created with `tempDir()` and small inline file sets written by a test helper; the writes use a database migrated with the committed `drizzle/`.
- **No test asserts the contents of the repository's real `content/`** (counts, emptiness, exact entries): the human edits it from the first day. Nor does any test import the real `content/` and require it to be valid (a content check as a periodic test is a roadmap idea, out of scope). What is tested:
  - the templates: copied, with a small fixture of lists written by the test (it has `verdura`, `primo`, `g`), into a temporary content folder and imported; every field name appears in them; `templates/` is not read by the import;
  - the starter lists: the four real list files are copied to a temporary folder and imported there (they must import without error), and each initial entry of D7 must be present with its name, in the listed relative order; entries added later are allowed, so extending the lists does not break the test;
  - the layout: the four list files, the two templates and the two folders exist (existence only).
- The write-failure scenario creates a trigger in the test database that rejects inserts into `recipe_step`.
- E2E (`e2e/`): the `start` helper also captures the standard error; new tests start the production server with `CONTENT_PATH` (and a temporary `DATABASE_PATH`) pointing to temporary fixtures: valid content is in the database after start; invalid content or a missing folder leaves the previous content, the server answers and the errors are in the output. The database is read with `better-sqlite3` after the server answers.
- The command tests spawn `node scripts/import-content.ts` with the environment variables on temporary folders (exit code, stdout, stderr).

## Risks / Trade-offs

- [Strictness annoys the human: unknown fields, empty optional fields, texts that must be quoted] → each error says what to change; the templates are written so the usual path (copy, fill the active lines) has none of them. The first real recipe is the usage test: friction found there is fed back as a change.
- [Unit names have no plural: "2 cucchiaio"] → the schema has only `name`; plurals are a display matter for the change that shows recipes (it may add a column then). Metric units are written as symbols (`g`, `ml`) for this reason.
- [Replace-all and future tables referencing content] → see D5; stated here so the next schema change decides it.
- [The import runs at every start and rebuilds everything] → fast for a personal book; if it ever is not, a content hash check can skip it.
- [A broken list file could make every reference to it look unknown] → references into a list that did not parse are not checked; the list's own error is reported once.
- [A typo in `CONTENT_PATH` at start prints an error and keeps the old data] → deliberate (D6), the error is in the terminal.

## Dependencies

| Package | Kind | Purpose | Why existing code or the standard library is not enough |
|---|---|---|---|
| `yaml` | runtime (`dependencies`) | parse YAML 1.2 content files with the line of every node | Node has no YAML parser; no installed package parses YAML (D1) |

## Assumptions

- `servings` and `prep_minutes` are required in a recipe file (they are `NOT NULL` in the database); only `cook_minutes` is optional among the three numbers listed in the agreed scope.
- The list fields keep the names of the agreed scope: `months`, `origin`, `allergens`, `tools`, `ingredients`, `steps`.
- File names of the lists are `ingredient-categories.yaml`, `courses.yaml`, `tools.yaml`, `units.yaml` directly under `content/`; templates are in `content/templates/`.
- A photo extension is accepted in any letter case, and `.jpeg` is accepted like `.jpg`.
- The extra courses (`lievitato`, `preparazione-base`), the 16 units and the 15 tools are the Planner's proposal.
