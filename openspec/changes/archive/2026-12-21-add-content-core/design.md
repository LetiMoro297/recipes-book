## Context

Already there: `src/lib/server/content/` reads the files into a `Snapshot` (`read.ts`) and checks it (`validate.ts`: `validate(snapshot)` works on the **text** of the files, reports every error as `{path, line, message}`, never writes). `import.ts` adds the photos and the database. `catalog.ts` reads the database for the site. `content-codes.ts` and `labels.ts` (`src/lib/`) hold the fixed codes and their Italian labels. `yaml` is already a runtime dependency. The templates and `docs/content.md` define the file format.

The human adds content through two front ends (terminal, site wizard) that need the same questions, the same order and the same rules. Hosting is undecided: a cloud database as the single source of truth is a possible later move. So the core only **reads** and **computes**; one function, `save` (change `add-content-save`), will be the only write seam.

## Module layout

Browser-safe code (pure; no Node, no `server/`) goes in `src/lib/add-content/`; the rest in `src/lib/server/add-content/` (convention in `docs/conventions.md`). Tests next to the code.

| Module | Side | Content |
|---|---|---|
| `src/lib/add-content/draft.ts` | shared | `RecipeDraft`, `IngredientDraft`, `LineDraft`, `StepDraft`; `emptyRecipeDraft()`, `emptyIngredientDraft()`; `draftId(draft)`; `addNewIngredient(draft, name)`; `pendingIngredients(recipe, existingIds, ingredients)` |
| `src/lib/add-content/id.ts` | shared | `idFromName(name)` |
| `src/lib/add-content/fields.ts` | shared | the catalogue (`recipeFields`, `ingredientFields`, `lineFields`, `stepFields`), `parseAnswer(field, text)`, `checkAnswer(field, value, draft?)` |
| `src/lib/add-content/choices.ts` | shared | the `Choices` type and `choicesOf(field, choices)` (the options of a field, static or from `Choices`) |
| `src/lib/server/add-content/choices.ts` | server | `readChoices(db)` |
| `src/lib/server/add-content/serialize.ts` | server | `recipeToYaml(draft)`, `ingredientToYaml(draft)` |
| `src/lib/server/add-content/existing.ts` | server | `readExisting(contentPath)`: the existing content as a `Snapshot` (the one place the core reads files) |
| `src/lib/server/add-content/check.ts` | server | `checkAddition(addition, existing)` |

The wizard's pages keep the draft in the browser and import only the shared modules; their `+page.server.ts` calls `readChoices` (to give the pages the `Choices`) and `checkAddition`. The terminal command imports everything. `add-content-save` takes the `files` of an `ok` check result and writes them: the core never needs to know where they go. Neither side imports the other's files except `server/` importing shared code.

## Decisions

**Draft keys are the YAML keys** (`prep_minutes`, `index_title`, `cook_minutes`), so the catalogue key, the draft key and the YAML key are the same string and no mapping exists. A draft is plain JSON (strings, numbers, booleans, arrays, objects; `undefined` for a skipped optional), so the browser can keep it in `sessionStorage` or a form. Values are typed (`servings: number`), not the raw text: `parseAnswer` turns what the person typed into a value, or an Italian error, and is the only place that does it (so `0,5` means 0.5 in both front ends).

**Groups.** A recipe draft has `lines_grouped` and `steps_grouped` (booleans, default false): the answer to the groups question, which the wizard asks before the lists. When false, any `group` on an item is ignored and not written. When true, every item is written with its `group` as found; an item without one is written without it, so the import reports "needs a group" (one authority, no copy of the rule). This gives all-or-none by construction.

**Catalogue.** A field is `{ key, question, hint, kind, required, ... }`. Kinds: `text` (one line), `longtext` (free text; the terminal reads one line, the wizard a text area), `integer`, `number`, `choice` (one of), `choices` (several of, no repetition), `list` (repeatable entries described by a sub-catalogue: `lineFields`, and `stepFields`). A choice field has `options`: either a fixed list (`{value, label}`: cost, diet, allergens, months, countries, with the existing labels of `labels.ts`) or a `source` (`courses`, `units`, `tools`, `categories`, `ingredients`) that `choicesOf` resolves from `Choices`. `integer` and `number` carry `min` (and `max`). The order is the order of the templates. The catalogue holds **no** checking rule beyond what the person needs at once: required, a number in its range, a value among the options. Everything else (index title is a part of the title, a unit needs a quantity, names unique, ...) is left to the check. `checkAnswer` is a deliberately small subset, and a test compares its verdict with the import's on the boundary values, so the two cannot drift silently.

**Texts.** Questions, hints, option labels and the messages of `parseAnswer`/`checkAnswer`/the core's own check errors are Italian. The messages that come from `validate` pass through unchanged, in English: translating them would duplicate the rules. (Assumption: the front ends may show them as they are, with the file and line.)

**Id from the name.** NFD-normalise, remove the combining marks, lowercase, turn every run of characters other than `a-z` and `0-9` into one hyphen, trim hyphens. `Pasta all'uovo` → `pasta-all-uovo`, `Crème brûlée` → `creme-brulee`. A name that gives nothing (`!!!`) gives `''`; the check reports it. The id is recomputed from the current title or name every time and never asked. There is no suffix on a clash: an id that exists is an error, the person picks another name.

**Choices.** `readChoices(db)` selects courses and categories in their file order (`position`), units, tools and ingredients in Italian alphabetical order (`byName`); a unit carries its `plural`. It reads the database, not the files, so a cloud database can serve the same query. A choice stale by an un-imported manual edit is caught by the check, which reads the files (see below).

**New ingredients.** A line refers to an ingredient by id. To add a new one the front end calls `addNewIngredient(recipe, name)`: it stores `new_ingredients[id] = name` (the id from the name) and returns the id for the line; if that id already exists in the ingredients, the line just uses the existing ingredient. `pendingIngredients(recipe, existingIds, ingredients)` returns `{id, name}` for each id used by a line, registered in `new_ingredients`, not existing and with no draft yet in `ingredients`, in order of first use. An id used by a line that is neither existing nor registered is not pending: it is a mistake, and the check reports it (unknown ingredient).

**Serialization** builds the YAML with the `yaml` package (`stringify` of an object with the fields in template order, `version: '1.2'` as the reader parses, no line folding, block lists for lines and steps, flow lists `[a, b]` for lists of plain values, two-space indent). The package quotes what needs it (`: `, a leading `-`, `"yes"` as text, a number-like text). Texts are trimmed; a skipped optional is not written; no comments. Line fields in the order `ingredient`, `quantity`, `unit`, `note`, `group`; a step is a plain text or, when the steps are grouped, `{group, text}`. No `id` or photo field exists in the files. The serializer does not repair anything (no sorting, no dropping of repeats): the check reports the problems.

**Check = the import's `validate` on file text.** `checkAddition(addition, existing)` where `addition = { recipe?: RecipeDraft; ingredients: IngredientDraft[] }` and `existing = { contentPath, snapshot }` from `readExisting`:

1. Serialize each draft; its path is `<contentPath>/recipes|ingredients/<id>.yaml`, as `save` will write it.
2. A draft whose id is `''` or already in the snapshot (the recipes or the ingredients) is an error on its own (Italian message, no line), and is not given to `validate`. Two drafts with the same id in one addition are the same error (the second).
3. Pending ingredients (see above) get a **placeholder** source `name: <name>` so that the recipe's references resolve and name uniqueness is checked; every error on a placeholder is dropped (it is incomplete on purpose). Their drafts come later, one at a time; once all are given the check is complete and strict.
4. Append the new sources to a copy of the snapshot (photo lists emptied: photos are not the core's business) and call `validate`.
5. Errors on the new files are returned as `errors`, each with `target` (`{kind, id}`) and `field`: the top-level YAML key of the line (`fieldAt(text, line)`), so a front end can send the person back to that question. Errors anywhere else (a broken existing file, a folder that cannot be read) are returned apart as `contentErrors`: the import would fail too, so no result is `ok` while there are any.
6. `ok` result: `{ ok: true, files, pending }`, `files` being `{ kind, id, path, text }` for the given ingredient drafts first, then the recipe, in the order `save` writes them; `pending` the placeholders. `save` will refuse an `ok` result with a non-empty `pending`.

Reading the files here, not the database, is deliberate: the files are the truth (ADR 0002) and the check must say what the next import will say, even if someone edited a file and did not import. The snapshot is a **parameter**, so a later cloud move replaces `readExisting` with another producer of a `Snapshot` and `check.ts` stays as is. `readExisting` reads with `readContent`, giving it photo folders that do not exist (so no photo is listed and no photo problem is reported): photos are checked by the import that follows the save.

**Reuse.** `validate`, `readContent`, `byName`, `labels.ts`, `content-codes.ts`, `test-support.ts` (`project`, `migratedDb`, fixture lists) are used as they are. `idRule`/`isId` from `validate.ts` are reused for the id. Nothing in `src/lib/server/content/` changes.

**Nothing is written.** No function of the core writes a file, the database or `$TMPDIR`; a test runs the check on a temporary content folder and compares the folder before and after.

## Runtime dependencies

None new. `yaml` is already a runtime dependency (the reader uses it); the core uses it to write.

## Risks / trade-offs

- **Light checks may drift from the import.** Mitigated: they are few, and a test compares them with `validate` on boundary values.
- **Placeholders.** A placeholder makes the recipe's reference to a pending ingredient resolve and drops the errors on the placeholder file. So a problem of the pending ingredient itself, such as a name that repeats an existing one, is reported only when its own draft is checked, not at the recipe stage.
- **Error messages in English** in an Italian flow: accepted to keep one set of rules; to be confirmed by the human.
