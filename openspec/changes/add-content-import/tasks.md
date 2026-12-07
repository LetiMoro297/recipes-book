## 1. Dependency and country codes

- [x] 1.1 Add `yaml` to `dependencies` (`npm install yaml`); check `npm ci` and the project checks still pass
- [x] 1.2 Add the 249 ISO 3166-1 alpha-2 codes (`countryCodes`) to `src/lib/content-codes.ts`; extend `content-codes.test.ts`: 249 entries, each two capital letters, no repetition, `IT`, `FR`, `GB`, `NO` present, `XX` and `UK` absent

## 2. Reading YAML with positions and reporting errors

- [x] 2.1 `src/lib/server/content/`: the `ContentError` type (`path`, optional `line`, `message`), the error formatter (`<path>:<line>: <message>`, sorted by path and line, final count line saying the database was not changed) and the typed reader over `yaml` nodes with line numbers (design D1, D2); tests: syntax error with line, repeated key, empty file, wrong top-level type, YAML 1.2 (`NO` is text), formatter output and ordering (scenarios "Syntax error", "Norway", "Several errors in several files")
- [x] 2.2 Reader accessors with tests: required and optional text (trimmed, empty, number/list/mapping instead of text, the unquoted `: ` hint), whole number with range, finite number, enumeration, list (empty, repetitions), mapping with unknown fields, id format (scenarios "Ranges and types", "Empty optional field", "Typo in a field name", "Unquoted colon in a step", "Repetitions in a list", "Valid ids")

## 3. Validation of each kind of file

- [x] 3.1 `validate` for list files: entries with `id` and `name`, id format, repeated ids, repeated names ignoring case, at least one entry, positions from the file order; tests on in-memory text (scenarios "A list file", "Duplicates")
- [x] 3.2 `validate` for ingredient files: all fields of the spec table, `months`, `origin` (uses `countryCodes`), `allergens`; tests: complete, minimal, each error (scenarios "Complete ingredient", "Minimal ingredient", "Real and unreal codes", "Repetitions in a list", "Empty optional field")
- [x] 3.3 `validate` for recipe files: scalar fields, `tools`, ingredient lines (`quantity`, `unit` needs `quantity`, `note`), `steps`, at least one line and one step, trimmed texts; tests: complete, minimal, decimal quantity, same ingredient twice, each error (scenarios of "Recipe file", "Text is trimmed", "YAML and field checks")
- [x] 3.4 Cross-file checks in `validate`: category, course, tool, unit and ingredient references, repeated ingredient names across files, references into a list that did not parse are skipped (design D3); tests: "Unknown reference", "Duplicates", "Same recipe title", "Line of an item in a list"

## 4. Reading the folders and the photos

- [x] 4.1 `read`: the content folder, the four list files, `recipes/` and `ingredients/` (missing `recipes/` or `ingredients/` = no file, missing root or list file = error, hidden entries ignored, folders and files that are not `<id>.yaml` reported, valid id check on file names); tests on temporary folders (scenarios "Wrong extension", "Invalid id", "Hidden files are ignored", "Missing content")
- [x] 4.2 `read` and `validate` for photos: the two photo folders (missing = none), hidden entries ignored; errors for orphan photos, photos of the other kind, two photos of one id, wrong extension (`.heic`, `.gif`), `.jpeg` accepted, `aglio.jpg` + `aglio.jpeg` as two photos, folders inside photo folders, entries directly in `<photos>/`; accepted extensions compared ignoring case and the stored name kept; tests for every photo scenario of the spec

## 5. Writing and importing

- [x] 5.1 `paths`: `defaultContentPath()` and `defaultPhotosPath()` from `CONTENT_PATH` and `PHOTOS_PATH`; test "Custom paths"
- [x] 5.2 `write`: `replaceContent(db, content)` in one transaction (design D5): delete in dependency order, insert lists, ingredients with children, recipes with children, consecutive positions from 0, `photo` column; tests on a migrated temporary database: "First import" (including `PRAGMA foreign_key_check`), "Removed content disappears", "Edited content", "Idempotent", "Photos set the column", "Write failure" (trigger on `recipe_step`), migration history untouched
- [x] 5.3 `importContent(db, { contentPath, photosPath })`: read, validate, write only without errors; result `ok` with the counts or the list of errors; tests: "Errors leave the database untouched" (one invalid file among fifty valid, compare every content table before and after), "Missing content" leaves the database untouched

## 6. Command and start

- [x] 6.1 `scripts/import-content.ts` (relative `.ts` imports, no aliases): apply pending migrations, import with the default paths, print the success line or the errors on the standard error, exit code 0 or 1; add `"content:import": "node scripts/import-content.ts"` to `package.json`; tests spawning the script on temporary folders: "Success" (exit 0, line with the counts, content in the database), "Failure" (non-zero, errors on stderr, database untouched), on a database that is not migrated yet
- [x] 6.2 Change `start` in `package.json` so the import runs after `db:migrate` and a failing import does not stop the server (design D6); in `e2e/server.spec.ts` make the `start` helper also capture the standard error, and add e2e tests: "Valid content at start", "Invalid content at start", "Missing content folder at start"; the existing start tests must still pass

## 7. Content files

- [x] 7.1 Create the four starter list files exactly as in design D7 (initial content), each with a short header comment (entry format, order rule), and the two folders `content/recipes/` and `content/ingredients/` with a `.gitkeep` each; add `content/` to `.prettierignore`; tests: see 7.4; `format:check` ignores a badly formatted file in `content/recipes/` ("Content is not checked as code", asserted on `.prettierignore` like `src/project.test.ts` does for `.worktrees`)
- [x] 7.2 Write `content/templates/recipe.yaml` and `content/templates/ingredient.yaml` as described in design D7; tests: see 7.4
- [x] 7.3 Check by hand, following only the template comments, that writing a recipe and an ingredient (with a photo each in `data/photos/`) works and that `git status` does not list the photos ("Photos are not in git"); undo the test files afterwards

- [ ] 7.4 Rework `src/lib/server/content/templates.test.ts` so that no test asserts the contents of the real `content/` (design D9): remove the test that imports the real `content/` and asserts the lists' ids and the empty `recipe` and `ingredient` tables, and the assertion that `content/recipes/` and `content/ingredients/` contain only `.gitkeep`. Keep or add, all on copies in temporary folders: the templates, copied as `ricetta-esempio.yaml` and `ingrediente-esempio.yaml` into a content folder with a list fixture written by the test (entries `verdura`, `primo`, `g`; it does not read the real list files), import with one recipe and one ingredient ("Templates import"); every field name of the two spec tables appears in the templates ("Every field is explained"); `templates/` is not read by the import ("Templates are not content"); the four real list files copied to a temporary folder import without error and contain every initial entry of design D7 with its name in the listed relative order, extra entries allowed ("Starter lists", design D7); the four list files, the two templates and the two folders exist, existence only ("Layout in the repository"). No test imports the real `content/` and requires it to be valid

## 8. Documentation and final checks

- [x] 8.1 `README.md`: add a "Content" section (layout of `content/`, the id rule, how to add a recipe or an ingredient by copying the template, how to extend the lists, photos in `data/photos/` and the convention, `npm run content:import` and what it prints, the behaviour at `npm start`, that the database is rebuilt and never edited by hand); add `CONTENT_PATH` and `PHOTOS_PATH` to the environment variables table; update the "Setup and run" text of `npm start` (migrations, then import); add the manual step of 7.3 to "Manual steps"; add "Content" to the sections asserted by `src/project.test.ts`
- [x] 8.2 Check that no other doc or spec still says `npm start` only applies migrations; run every project check from `README.md` (lint, format check, type check, unit and e2e tests) and `npm run content:import` on a new `DATABASE_PATH`; check `git status` is clean afterwards
