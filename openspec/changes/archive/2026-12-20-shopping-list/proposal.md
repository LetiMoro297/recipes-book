## Why

A recipe with parts ("Per l'impasto", "Per la crema") often names the same ingredient in several groups, so reading the ingredient list to shop means adding up by hand. A shopping list that merges the lines, at the servings the cook chose, saves that.

## What Changes

- In recipes whose ingredient lines have groups, a button "🛒 Lista della spesa" appears on the right under the "Ingredienti" heading. It opens a sheet of paper drawn in the site (CSS, no image): ruled lines, punched holes on the left, torn right edge. The human's reference is squared paper; they want ruled lines instead.
- The sheet lists every ingredient once, in the order of its first appearance, at the servings chosen in the servings control:
  - the same ingredient and unit are summed over all groups (2 uova + 1 uovo = 3 uova);
  - different units of the same ingredient are joined ("50 g + 1 cucchiaio");
  - an ingredient without quantity is listed once, by name.
- The sheet closes with ✕, Esc or a click outside it. It works without JavaScript at the recipe's own servings.
- A pure function computes the rows; the formatting of a quantity with its unit, today inside the page, moves to `src/lib/recipe-view.ts` and is reused.
- `README.md` (recipe page description and manual steps) explains the button and the sheet.

Out of scope: a button in recipes without ingredient groups; converting between units (50 g + 1 cucchiaio stay two amounts); showing the groups or the notes of the lines in the list; checkboxes, printing, sharing or saving the list; keeping the sheet open across pages; any change to the content format, the import or the database.

## Dependencies

`recipe-groups` (merged): the button's condition and the `group` of each line returned by `getRecipe`.

## Capabilities

### New Capabilities

- `shopping-list`: the button, the aggregation rules, the servings it follows, how the sheet closes, its look and its texts.

### Modified Capabilities

None. The existing `recipe-page` requirements are unchanged: the button and the sheet sit next to the ingredient lines, which are shown as before.

## Impact

- `src/lib/shopping-list.ts` and `shopping-list.test.ts` (new); `src/lib/recipe-view.ts` and its test (`formatAmount`); `src/lib/labels.ts` (texts).
- `src/routes/ricette/[id]/+page.svelte`, its `page.test.ts`, `e2e/recipe-page.spec.ts`.
- `README.md`.
