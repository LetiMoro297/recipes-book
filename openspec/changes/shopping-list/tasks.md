## 1. Pure functions

- [ ] 1.1 In `src/lib/recipe-view.ts` add `formatAmount(quantity, unit)` as in design.md ("Shared amount formatting"); unit tests in `recipe-view.test.ts`: `6 spicchio` → "6 spicchi", `1,04 spicchio` → "1 spicchio", `500 g` → "500 g", a quantity with no unit → "2"
- [ ] 1.2 Create `src/lib/shopping-list.ts` with `shoppingList` as in design.md ("A pure function computes the rows"). In `shopping-list.test.ts` cover the scenarios of "Shopping list rows" (order, one row per ingredient), "Amounts of one unit are summed" (all three), "Different units are joined" (both), "Ingredients without quantity" (both) and the pure-function scenario "Rescaled" of "Shopping list follows the servings". Run `npm run test:unit -- src/lib`: all pass

## 2. Recipe page

- [ ] 2.1 In `src/lib/labels.ts` add `shoppingListLabel` ("Lista della spesa") and `closeShoppingListLabel` ("Chiudi la lista della spesa")
- [ ] 2.2 In `src/routes/ricette/[id]/+page.svelte` make `amount()` use `formatAmount`; add the button, the popover sheet and its rows as in design.md ("Button and sheet markup"), with the `ontoggle` focus of the close button
- [ ] 2.3 Style the button and the sheet as in design.md ("The sheet is CSS only"): ruled lines, holes by mask, torn edge by `clip-path`, scroll, no motion, custom properties only
- [ ] 2.4 In the route's `page.test.ts` cover the scenarios of "Shopping list button" (all three), "Shopping list rows", "Shopping list follows the servings" (server-rendered default), "Closing the sheet" (markup), "Sheet look" (rules in the component) and "Shopping list code" (one definition); the existing tests keep passing. Run `npm run test:unit -- src/routes/ricette`: all pass
- [ ] 2.5 In `e2e/recipe-page.spec.ts` add one grouped recipe with `uova` in two groups, and check over HTTP the button, the row "Uova 3" and the absence of the button in an ungrouped recipe. Run `npm run test:e2e -- e2e/recipe-page.spec.ts`: it passes

## 3. Docs

- [ ] 3.1 In `README.md`, Description: add to the recipe page sentence that a recipe with ingredient groups has a "🛒 Lista della spesa" button opening a ruled-paper sheet with the ingredients summed at the chosen servings (same unit summed, different units joined); in "Manual steps" → "Recipe page" add a bullet "**Shopping list**" for the manual scenarios "Closing and opening" and "Look"

## 4. Checks

- [ ] 4.1 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
