## Why

In a recipe with ingredient groups the lines follow the order the author wrote, so finding an ingredient in a long group is slow. Sorting them alphabetically inside each group makes the list easy to scan.

## What Changes

- Recipe page: when the ingredient lines have groups, the lines inside each group are shown in Italian alphabetical order of the ingredient name, with the same collator as `byName` in `src/lib/sort.ts` (ignores case and accents). Lines with the same name keep the order written.
- The groups, and the repeated runs of one group (`Impasto`, `Crema`, `Impasto`), keep the order written; sorting is inside each run.
- A recipe without groups is unchanged: its lines stay in the order written.
- `README.md` describes the order.

Out of scope: the steps (order and groups unchanged); the shopping list (rows keep the order of each ingredient's first line); the index card; the order of the groups; the stored order in the database and in the content files.

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `recipe-page`: "Ingredient groups" (order inside a group) and "Ingredient lines" (the order written does not apply inside groups).

## Impact

- `src/lib/recipe-view.ts` (and its test), `src/routes/ricette/[id]/+page.svelte`, `src/routes/ricette/[id]/page.test.ts`, `e2e/recipe-page.spec.ts`, `README.md`.
- No data, schema, import or dependency change.
