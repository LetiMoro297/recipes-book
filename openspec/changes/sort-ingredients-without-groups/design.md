## Context

`+page.svelte` renders `groupRuns(recipe.ingredients)` and applies `sortedByName` to each run only when the recipe has groups (`grouped`). A recipe without groups is one run (`group: null`), so the same helper sorts it.

## Decisions

### Always sort each run

Apply `sortedByName` to every run, dropping the `grouped` condition for the sort (the condition stays for the subheadings and the shopping list button). One code path, no new helper: ties keep the order written because `byName` breaks name ties by id and `Array.prototype.sort` is stable, as already decided in the archived change.

### Display only

The sort stays in the view: `recipe.ingredients`, the shopping list, the card and the stored data keep the order written.

## Risks / Trade-offs

None: the change only widens a condition. Tests that assumed the old order (listed in `tasks.md`) change with it.
