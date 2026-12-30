## 1. Server

- [x] 1.1 Add `delete_recipe` to `activity.action` (check `npm run db:generate` produces no migration) and write the delete function: one batch, log entry first; unit tests for rows removed, content kept, unknown or repeated deletion, failed write
- [x] 1.2 Add the `delete` action of `/ricette/[id]` (`requireOwner`, 303 to the schedario, 404); tests for owner, other levels, author, unknown recipe and log entries
- [x] 1.3 `saveRecipeEdit`: a recipe deleted during the save answers `undefined`; tests for saving after and during a deletion, with a new ingredient

## 2. Page

- [x] 2.1 Add the texts to `labels.ts`, and the button and popover confirmation to the recipe page for the owner; render tests with and without owner
- [x] 2.2 Remove the recipe's edit slot when the confirmation is submitted (function in `draft-store.ts`); unit test that only that slot goes

## 3. End to end and docs

- [x] 3.1 `tests/e2e/delete-recipe.spec.ts`: owner deletes (303, page, photo and edit 404, card gone), non-owner refused
- [x] 3.2 `tests/e2e/browser/delete-recipe.spec.ts`: the flow of the `browser-tests` delta, on a recipe of its own, so that no other test loses its data
- [x] 3.3 `docs/content.md`: deleting a recipe (who, what is removed, `delete_recipe`), with a link to ADR 0011

## 4. A recipe added again at the same address

- [x] 4.1 Pure series function in `src/lib/`; `saveAddition` gives a new recipe its series; unit tests: first version, edits keep the series, added again differs
- [x] 4.2 `saveRecipeEdit`: another series answers `undefined`, before the check and after a failed batch; tests: re-added before the save and during it, with a series 0 original, and the same series still 409
- [x] 4.3 `EditState.restore` drops and removes a slot of another series; unit tests, the same series still restored
- [x] 4.4 `docs/content.md`: the series in the `recipe.version` sentence
