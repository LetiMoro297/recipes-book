## 1. Shared model

- [x] 1.1 `src/lib/add-content/id.ts`: `idFromName`; unit tests: the examples of the spec, accents, apostrophes, digits, only symbols (empty), result always passes `isId` or is empty. Spec: "Id from the name"
- [x] 1.2 `src/lib/add-content/draft.ts`: draft types (keys = YAML keys, `lines_grouped`, `steps_grouped`), `emptyRecipeDraft`, `emptyIngredientDraft`, `draftId`; unit tests: empty drafts survive a JSON round trip, no `id`/`photo` key, `draftId` follows the title/name. Spec: "Draft model", "Id from the name" (draft id)
- [x] 1.3 `draft.ts`: `addNewIngredient`, `pendingIngredients`; unit tests for each scenario of "New ingredients of a recipe" (order of first use, one at a time, existing name, unused, unregistered)

## 2. Catalogue and answers

- [x] 2.1 `src/lib/add-content/fields.ts`: the catalogue (`recipeFields`, `ingredientFields`, `lineFields`, `stepFields`) in template order, with Italian question and hint, kind, required, `min`/`max`, fixed options (labels from `labels.ts`) and choice sources; unit tests: every field of the two templates and of `docs/content.md` has exactly one entry in the same order, none for `id`/`photo`, required flags equal the import's, texts non-empty, fixed options equal the `content-codes.ts` lists. Spec: "Field catalogue"
- [x] 2.2 `fields.ts`: `parseAnswer` and `checkAnswer` (Italian errors; decimal comma; refuse fractions); unit tests for the scenarios of "Answers and light checks", including the comparison with `validate` on boundary values (build the YAML with `recipeToYaml` once task 4.1 is done, or with `y()` from `test-support.ts`)
- [x] 2.3 `src/lib/add-content/choices.ts`: the `Choices` type and `choicesOf(field, choices)`; unit tests: fixed options, each source, unit plural kept. Spec: "Choices from the database" (options of a field)

## 3. Choices from the database

- [x] 3.1 `src/lib/server/add-content/choices.ts`: `readChoices(db)` (positions for courses and categories, `byName` for the rest, unit plural); unit tests with `migratedDb()` and `replaceContent`/`project()` fixtures, and with a missing content folder. Spec: "Choices from the database"

## 4. YAML

- [x] 4.1 `src/lib/server/add-content/serialize.ts`: `recipeToYaml` and `ingredientToYaml` as in the design (template order, trimmed, optional skipped, flow lists, groups by flag, `yaml` 1.2, no folding); unit tests: the two exact texts of the spec, awkward texts (quotes, `: `, leading `-`, `yes`, number-like), groups scenarios, `cook_minutes: 0`, and a round trip: parse with the import's reader (`validate` on the text) and compare with the draft values. Spec: "Recipe YAML", "Ingredient YAML"
- [x] 4.2 The text of the two templates' example values, as drafts, serializes to something that imports (reuse the `templates.test.ts` approach: `importContent` on a `project()`); unit test

## 5. Check

- [x] 5.1 `src/lib/server/add-content/existing.ts`: `readExisting` (with `readContent`, no photo folders); unit tests on a `project()` folder: lists and files read, photo problems ignored, a missing folder reported as a content error
- [x] 5.2 `src/lib/server/add-content/check.ts`: `checkAddition` steps 1–6 of the design (paths, own id errors, placeholders for pending ingredients, `validate`, errors split into `errors` with target and `field` and `contentErrors`, `files` order, `pending`); unit tests for every scenario of "Check with the import rules", "Recipe and new ingredients together", "Existing ids are never overwritten", "Existing content read", using `project()` from `test-support.ts`
- [x] 5.3 "The core writes nothing" test: run `checkAddition` (ok and not ok) on a temporary content folder and compare every file (names, bytes) before and after; and an end to end consistency test: the text of an `ok` result, written by the test into a copy of the content folder, imports with `importContent`

## 6. Docs and checks

- [x] 6.1 `docs/content.md`: a short "Adding content" bullet: the core (`src/lib/add-content/`, `src/lib/server/add-content/`) that the terminal command and the site wizard share, add only (no editing), id from the name, no photo handled (the photo goes in `data/photos/<kind>/<id>.<ext>`), the check = the import's rules; no mention of the commands or pages that do not exist yet
- [x] 6.2 Run `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`; `npx openspec validate add-content-core --strict`
