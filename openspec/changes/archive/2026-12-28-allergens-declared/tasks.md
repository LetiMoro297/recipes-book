## 1. Storage and content

- [x] 1.1 Add `no_allergens` to the schema and generate the migration (`npm run db:generate`; the SQL is one `ALTER TABLE ... ADD`). Tests: default, and migration of a database with content.
- [x] 1.2 Add the `none` value, `noAllergens` on the content type and its handling in the import validator; content and backup export write `[none]`. Tests: the import scenarios and the three-state backup round trip.
- [x] 1.3 Explain `[none]` in `content/templates/ingredient.yaml`. In `tests/fixtures/content/ingredients/`, give the ingredients without `allergens` the value `[none]`, keeping at least one not stated (including the one with no optional field). Update the tests that relied on them.

## 2. Adding from the site

- [x] 2.1 Make `allergens` required with the "Nessuno" option and exclusivity (catalogue, labels, hint, draft type, `checkAnswer`, `checkAddition`). Tests: light check, parser of ingredient and recipe, saved rows, check equal to import, stored draft without the answer.
- [x] 2.2 Make `ChoicesInput` replace picks for the exclusive option. Test it; update the unit and e2e wizard tests and answer "Nessuno" in `tests/e2e/browser/add-recipe.spec.ts`.

## 3. Showing

- [x] 3.1 Add the state helper and the texts; show the three states on the ingredient page and card. Tests: component and page tests, `tests/e2e/ingredient-page.spec.ts`.
- [x] 3.2 Give recipes the names of the not-stated ingredients and show the warning on the recipe page and index card. Tests: catalogue, component and page tests, `tests/e2e/recipe-page.spec.ts`.

## 4. Docs and checks

- [x] 4.1 Update `docs/content.md` with the three states.
- [x] 4.2 Run the local checks and the touched e2e files, one at a time.
