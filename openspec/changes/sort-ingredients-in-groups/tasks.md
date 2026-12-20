## 1. Sorting

- [x] 1.1 In `src/lib/recipe-view.ts` add a pure helper that returns a copy of a run's lines (`{ id, name }`) ordered with `byName` from `src/lib/sort.ts`, input untouched, stable; unit tests in `recipe-view.test.ts` for "Accents and case", "Same ingredient twice in a group" and "Sorting function". Run `npm run test:unit -- src/lib`: all pass
- [x] 1.2 In `src/routes/ricette/[id]/+page.svelte` apply it to the lines of each `groupRuns` run when the recipe's lines have groups (the same condition as the shopping list button); a recipe without groups, the steps and `shoppingList(...)` keep the original order

## 2. Tests

- [x] 2.1 In `src/routes/ricette/[id]/page.test.ts` (next to the group subheading tests at "shows a group subheading before each run of lines") cover "Unsorted lines in two groups", "Groups keep the order written", "Group back after another", "Quantities and notes follow their line", "No groups" and "Steps and shopping list unchanged"; the existing tests keep passing. Run `npm run test:unit -- src/routes/ricette`: all pass
- [x] 2.2 In `e2e/recipe-page.spec.ts` add one grouped recipe with unsorted lines in two groups, one accented name and the same ingredient twice, and check over HTTP the order of the lines under each subheading and the order of the shopping list rows; the existing `gruppi`, `lista` and ungrouped-order tests (`the ingredient lines, in order…`) stay unchanged and pass. Run `npm run test:e2e -- e2e/recipe-page.spec.ts`: it passes

## 3. Docs

- [x] 3.1 In `README.md` ("Groups", content format) and the Description sentence on the recipe page, say that inside each ingredient group the page lists the lines alphabetically (the file keeps the order written)

## 4. Checks

- [x] 4.1 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
