## 1. Data

- [x] 1.1 Add `ingredient.deleted` and the log action `delete_ingredient` to `schema.ts`, generate the migration; test that it keeps every row
- [x] 1.2 Accept `deleted: true` in ingredient files (validation, import, template) and export it in the backup; tests with the round trip
- [x] 1.3 Move `recipe-version.ts` to `version.ts`; give added ingredients a new series; 404 in `saveIngredientEdit` for a deleted one or another series; tests

## 2. Deleting

- [x] 2.1 `deleteIngredient` (mark or remove, log, all or nothing); tests
- [x] 2.2 Ingredient page: owner's button, confirmation with the warning, `delete` action, own draft dropped; tests for guard and HTML
- [x] 2.3 Leave deleted ones out of list, ingredient cards, choices and ingredient edit; red screen on their page; tests

## 3. Recipes with a missing ingredient

- [x] 3.1 `catalog.ts`: flagged lines, missing names, diet and allergens without them, `none` when nothing is left; tests
- [x] 3.2 Recipe page: warning, triangle component with its name, plain link without card; tests
- [x] 3.3 Card and tab: `data-missing`, light red (contrast test as for the other card colours), triangle beside "Allergeni"; tests
- [x] 3.4 Edit: `kept` choices, name and triangle on list and summary, `resolveIngredient`, parse and save; tests

## 4. Restoring

- [x] 4.1 `checkAddition` matches deleted ingredients by name and maps ids, lines and photos; tests (alone, in a recipe, renamed, old name, rename to it)
- [x] 4.2 Restore statements with the lock, new series; tests (rows replaced, double restore, failed write)

## 5. Closing

- [x] 5.1 e2e `tests/e2e/delete-ingredient.spec.ts` (guard, delete, pages, restore) and the browser flow `tests/e2e/browser/delete-ingredient.spec.ts`
- [x] 5.2 Update `docs/content.md` and `docs/manual-steps.md` (red screen and light red, by eye)
- [x] 5.3 Run the local checks and the e2e file
