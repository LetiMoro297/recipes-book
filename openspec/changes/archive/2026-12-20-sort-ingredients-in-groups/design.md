## Context

`+page.svelte` renders `groupRuns(recipe.ingredients)`: one `<h3>` and one `<ul>` per run of consecutive lines with the same group. The shopping list uses `shoppingList(recipe.ingredients, …)` on the original order. `byName` in `src/lib/sort.ts` already gives the Italian order (collator `it`, `sensitivity: 'base'`, ties by id) used by the index and ingredient lists.

## Goals / Non-Goals

**Goals:**
- Lines sorted by name inside each run of a group, with the collator of `byName`.

**Non-Goals:**
- Reordering runs, steps, the shopping list, or the stored data.

## Decisions

### Sort at display time, per run, only for grouped recipes

The sort happens in the view, not in `getRecipe` or the import, so the stored order and the shopping list (which reads `recipe.ingredients` as is) stay untouched. A pure helper in `src/lib/recipe-view.ts`, applied by the page to each run of `groupRuns`, returns a copy of the run's lines ordered with `byName` (lines have `id` and `name`). The page applies it only when the lines have groups: the existing "Ingredient lines" order for a recipe without groups is unchanged, and groups are all-or-none, so "has a group" is true for the whole list or for none.

Reason for per-run (not per group name): the same group may come back after another (`Impasto`, `Crema`, `Impasto`) and the page shows three subheadings; merging the runs would change the groups' order, which the scope keeps.

### Ties

`byName` breaks name ties by id; lines with the same id (same ingredient twice in a group) compare equal, and `Array.prototype.sort` is stable, so they keep the order written.

### Accents

Because the collator ignores case and accents, "Àcini" sorts with "A" and "Zucchero" last; no extra code. Reusing `byName` keeps one definition of the Italian order.

## Risks / Trade-offs

- An author who wrote a deliberate order inside a group loses it on the page; accepted by the human, the file keeps it.
