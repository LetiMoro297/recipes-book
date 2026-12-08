## 1. Shared labels

- [x] 1.1 `src/lib/labels.ts` (diet forms, costs, allergens, months, `countryName`, `countryFlag`; tables typed over the lists of `content-codes.ts`); unit test `labels.test.ts`: scenarios "Every code has a text", "Diet forms", "Texts", "Italian names", "Flags", "Every code has a name"

## 2. Page logic

- [x] 2.1 `src/lib/ingredient-view.ts` (`visibleOrigin`, `seasonCells`, `costLevel`, `orderAllergens`); unit test `ingredient-view.test.ts`: scenarios "Italy first", "Written order", "More than three", "Exactly three", "Season months" (cells for `[6,7,8]`), "Months in any written order", "Levels" (cost levels), "EU order"

## 3. Data

- [x] 3.1 `getIngredient(db, id)` in `src/lib/server/catalog.ts` (category name, months, origin in written order, allergens, recipes distinct and in Italian order, `undefined` for an unknown id); tests on a temporary migrated database in `catalog.test.ts`: scenarios "Recipes listed", "Several lines of one recipe", "Other recipes not listed", "No recipe", unknown id

## 4. Page

- [x] 4.1 `src/routes/ingredienti/[id]/+page.server.ts` (load, `error(404)` when unknown) and `+page.svelte` with the parts in the order of the spec, `data-diet` accent, photo or placeholder, cost, season strip, origin, allergens, `<details>` of the recipes, the empty text, scoped styles from the `app.css` tokens, title with `pageTitle`
- [x] 4.2 Component test with `render` from `svelte/server` and hand-made data: scenarios "Full ingredient", "With a photo", "Without a photo", "Vegan", "Vegetarian", "None", "Description present", "Description absent", "Levels", "Season months", "All year", "Italy first", "No origin", "No allergens", "Recipes listed", "No recipe", "Names are text"

## 5. End-to-end tests

- [ ] 5.1 Move the fixture helpers (`content`, `serve`, builders) of `e2e/site.spec.ts` to `e2e/support.ts`, with the ingredient and recipe builders accepting optional fields (description, months, origin, allergens, cost, diet, ingredient lines); `site.spec.ts` unchanged in behaviour
- [ ] 5.2 `e2e/ingredient-page.spec.ts` on a spawned server with fixture content and a temporary photos folder: scenarios "Existing ingredient", "Unknown ingredient", "Reflects the database" (run `content:import` on the same database while the server runs), "Names are text", "Full ingredient", "With a photo" (the photo URL answers 200), "Without a photo", "Vegan", "Vegetarian", "None", "Season months", "All year", origin scenarios, "EU order", "Recipes listed", "Several lines of one recipe", "No recipe", "Nothing from outside", "Ingredient path is served" (a home link requested)
- [ ] 5.3 `e2e/home.spec.ts`: the "pages of the next changes" test checks only `/ricette/pasta-aglio-olio` (scenario "Pages of the next changes")

## 6. Documentation

- [ ] 6.1 README: description (the ingredient page exists, labels in `src/lib/labels.ts`, recipe page still to come) and the manual steps "Ingredient page" (scenarios "Square crop", "Accent colours", "Dimming", "Collapsed by default", "Look and layout")

## 7. Checks

- [ ] 7.1 Run `npm run lint`, `format:check`, `check`, `test:unit`, and the e2e files of this change (`npm run test:e2e -- e2e/ingredient-page.spec.ts e2e/home.spec.ts e2e/site.spec.ts`); `git status` clean after the build
