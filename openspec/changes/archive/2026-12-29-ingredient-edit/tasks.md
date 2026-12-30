## 1. Base

- [x] 1.1 Add `ingredient.version` and the log action `edit_ingredient` to the schema; generate the migration (one `ALTER TABLE ... ADD`). Tests: default, migration of a database with content.
- [x] 1.2 In `urls.ts`, give the page of an item by kind and let `parentPath` handle an ingredient edit. Tests: `urls.test.ts`.

## 2. Server

- [x] 2.1 Write `ingredientDraftOf` and `readIngredientToEdit`; use the former in the backup export. Tests: every field, the three allergen states, backup output unchanged, ingredient photo gone during the backup.
- [x] 2.2 Apply the name rule in `checkAddition`, for additions and for the edit of an ingredient; `readExisting` returns ingredient versions. Tests: scenarios of "Ingredient names are not confusable" and "Name of an edited ingredient" on the check; existing recipe checks unchanged.
- [x] 2.3 Write `saveIngredientEdit` with the shared child inserts. Tests: scenarios of "Saving an ingredient edit", "Ingredient address stays", "Photo of an edited ingredient", "Concurrent ingredient save refused" (also between check and write), the log, at most 5 database calls.
- [x] 2.4 Make the `/modifica` load and action files serve the kind `ingrediente`. Tests: guard test for both kinds, address statuses, refused forms.

## 3. Wizard

- [x] 3.1 Let `EditFlow`, its layout and `FlowPage` take the kind; texts by kind ("Modifica ingrediente", conflict error) in `labels.ts`. Tests: rendered screens and links of an ingredient edit, cancel target; recipe edit tests unchanged.
- [x] 3.2 Compare months and allergens as sets in `sameDraft`. Tests: scenarios of "Unsaved ingredient changes kept in the browser".

## 4. Site

- [x] 4.1 Show "Modifica" on the ingredient page to who can edit. Tests: page test by level.
- [x] 4.2 Write `tests/e2e/edit-ingredient.spec.ts` (HTTP): access by level, addresses, an edit with photo, the 409; update the addresses expected 404 in `edit-recipe.spec.ts`.
- [x] 4.3 Write `tests/e2e/browser/edit-ingredient.spec.ts` for "Edit an ingredient flow". Agents cannot run it: check it by lint, types and reading.

## 5. Docs and checks

- [x] 5.1 Update `docs/content.md` (editing ingredients, ADR 0010, name rule) and `docs/manual-steps.md` (link and editing on a phone).
- [x] 5.2 Run the local checks, then `edit-ingredient`, `edit-recipe`, `ingredient-page` and `add-wizard` e2e files, one at a time.
