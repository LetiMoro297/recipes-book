## 1. Base

- [x] 1.1 Add `recipe.version` and the log action `edit_recipe` to the schema; generate the migration (its SQL is one `ALTER TABLE ... ADD`). Tests: default, and migration of a database with content.
- [x] 1.2 Add `canEdit` to the session, `app.d.ts` and the layout data, and `requireCanEdit()`. Tests: the three levels and the owner.
- [x] 1.3 Add the edit paths and the parent of an edit address to `urls.ts`. Tests: `urls.test.ts`.

## 2. Wizard

- [x] 2.1 Give `Flow` its `editing` and the functions for the addresses of its screens and entries; use them in every wizard component. Add the edit's movement (next, back) and reach. Tests: flow functions, links of the rendered components in both modes.
- [x] 2.2 Let `WizardState` take its slot; add the edit's state: starting draft and version, changed or not, restore, discard, photo removal. Tests: the scenarios of "Unsaved changes kept in the browser", damaged slots included, and of "Screens open in any order".
- [x] 2.3 Move the logic of the two `/aggiungi` pages to shared components. The tests of adding pass with unchanged expectations.
- [x] 2.4 Adapt `SummaryScreen` and `PhotosSection` to the edit: texts in `labels.ts`, note of restored changes, "Annulla" with its confirmation, current photo with "Togli" and "Rimetti". Tests: renders of each state, in adding too.

## 3. Server

- [x] 3.1 Write the function from the rows of a recipe to its draft and use it in the backup export; the export skips a photo that is gone. Tests: every field, groups per list, backup unchanged, photo gone.
- [x] 3.2 Let the check work for an edit (own id, other rules unchanged) and read the stored version with the existing content. Tests: own title, another recipe's title, index title, new ingredients.
- [x] 3.3 Write the save of an edit: lock, update, children, photo in its three cases, log entry, conflict after a failed write. Tests: the scenarios of "Saving an edit", "Address and author stay", "Photo of an edited recipe", "Concurrent save refused" (also between check and write) and "Edited recipes are recorded"; at most 5 database calls.
- [x] 3.4 Move the reading of the save form to a shared function. Add the routes under `/modifica`: layout load, redirect, screens, entry screens and `?/save`. Tests: a guard test over every load and action, statuses of the addresses, refused forms.

## 4. Site

- [x] 4.1 Show "Modifica" on the recipe page to who can edit. Tests: page test by level.
- [x] 4.2 Write `tests/e2e/edit-recipe.spec.ts` (HTTP): access by level, addresses, an edit with photo added, replaced and removed, the 409, the body over the limit.
- [x] 4.3 Write `tests/e2e/browser/edit-recipe.spec.ts` with the scenarios of "Edit a recipe flow". Agents cannot run it: check it by lint, types and reading.

## 5. Docs and checks

- [x] 5.1 Update `docs/content.md` (editing, version, conflict, unsaved changes, photo), `docs/conventions.md` (`requireCanEdit()` under `/modifica`) and `docs/manual-steps.md` (editing on a phone, look of the link).
- [x] 5.2 Run the local checks, then `add-wizard`, `edit-recipe`, `recipe-page` and `access` e2e files, one at a time.
