## 1. Sorting

- [x] 1.1 In `src/routes/ricette/[id]/+page.svelte` apply `sortedByName` to every run of `groupRuns(recipe.ingredients)`, with or without groups; subheadings, the shopping list button and `shoppingList(...)` keep their conditions and the original order. `sortedByName` is reused, not duplicated; its unit tests need no change

## 2. Tests

- [x] 2.1 In `src/routes/ricette/[id]/page.test.ts` replace "keeps the order written without groups" (`sale`, `aglio` → `['Sale', 'Aglio']`) with a test of "No groups" (`['Aglio', 'Sale']`, no `<h3`) and add "No groups, same ingredient twice". Other tests there (`aglio`/`pasta`, `sale`/`uova`, single line) are already alphabetical and stay as they are. Run `npm run test:unit -- src/routes/ricette`: all pass
- [x] 2.2 In `e2e/recipe-page.spec.ts` change the test "the ingredient lines, in order, with quantity, unit and note": the fixture `pasta-aglio-olio` is not alphabetical (`aglio`, `pasta`, `uova`, `sale`, `aglio`), so the expected lines become `Aglio 6 spicchi`, `Aglio 1 spicchio tritato`, `Pasta 500 g`, `Sale`, `Uova 2 sbattute` ("Lines written out of order"); rename it to say "alphabetical". `unita` (`aglio` ×3, `pasta` ×2) is already sorted with ties in the order written: unchanged. Run `npm run test:e2e -- e2e/recipe-page.spec.ts`: it passes

## 3. Docs

- [x] 3.1 In `README.md` ("Groups" and the recipe page Description sentence, now "ingredients (sorted by name inside each group)"), say that the page lists the ingredient lines alphabetically, inside each group when there are groups (the file keeps the order written); the comment "The order is kept" in the content template (`content/templates`, ingredients field) must still be true for the file: reword it only if it speaks of the page

## 4. Checks

- [x] 4.1 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
