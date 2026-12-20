## Why

The ingredient lines of a recipe with groups are already alphabetical inside each group, but a recipe without groups still shows them in the order written, so the same list reads in two different orders. The human decided that every recipe shows its lines alphabetically.

## What Changes

- Recipe page: the ingredient lines of a recipe without groups are shown in Italian alphabetical order of the ingredient name, with the same collator as `byName` in `src/lib/sort.ts` (ignores case and accents). Lines with the same name keep the order written.
- This replaces the rule "without groups the lines keep the order written".
- `README.md` describes the order for every recipe.

Out of scope: the steps (order and groups unchanged); the shopping list (rows keep the order of each ingredient's first line); the index card (ingredients in the order of their first line); the order of the groups; the stored order in the database and in the content files.

## Dependencies

`sort-ingredients-in-groups` (merged and archived in the base branch). None other.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `recipe-page`: "Ingredient lines" (alphabetical order, not the order written) and "Ingredient order in groups" (the "Without groups" sentence and the "No groups" scenario).

## Impact

- `src/routes/ricette/[id]/+page.svelte` (the `grouped` condition around `sortedByName` goes away), `src/routes/ricette/[id]/page.test.ts`, `e2e/recipe-page.spec.ts`, `README.md`.
- `sortedByName` in `src/lib/recipe-view.ts` is reused as is.
- No data, schema, import or dependency change.
