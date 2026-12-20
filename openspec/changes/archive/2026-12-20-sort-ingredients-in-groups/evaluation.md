# Evaluation: sort-ingredients-in-groups

## Iteration 1 — 2026-12-20 — PASS

### Alignment
The proposal, design, tasks and delta spec agree with each other. The delta spec changes "Ingredient groups" and "Ingredient lines" and adds "Ingredient order in groups". It does not duplicate or contradict an existing requirement. The "Ingredient lines" change ("order written, except inside groups") fits the new requirement. `byName` in `src/lib/sort.ts` matches the design: collator `it`, `sensitivity: 'base'`, ties by id.

### Checks run
| Command | Result |
|---|---|
| `openspec validate sort-ingredients-in-groups --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 486 tests pass |
| `npm run test:e2e -- e2e/recipe-page.spec.ts` | 17/17 pass |
| `git status --short` | clean |

### Completeness
Tasks: 5/5 done (1.1, 1.2, 2.1, 2.2, 3.1, 4.1 are ticked and in the diff). Requirements: 3/3 implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Ingredient order in groups | Unsorted lines in two groups | yes | `+page.svelte:165`; `page.test.ts` "sorts the lines by name inside each group" |
| | Accents and case | yes | `recipe-view.test.ts` "ignores case and accents"; e2e `Àcini` |
| | Groups keep the order written | yes | `page.test.ts` "keeps the groups in the order written" |
| | Group back after another | yes | `page.test.ts` "sorts each run … on its own"; `groupRuns` is untouched |
| | Same ingredient twice in a group | yes | `recipe-view.test.ts` "keeps the same ingredient twice…"; e2e `uova` 2 and 3 |
| | Quantities and notes follow their line | yes | `page.test.ts` "keeps each sorted line with its own quantity, unit and note" |
| | No groups | yes | `+page.svelte` `grouped ? … : run.items`; `page.test.ts` "keeps the order written without groups" |
| | Steps and shopping list unchanged | yes | `shoppingList(recipe.ingredients…)` untouched; `page.test.ts` "leaves the steps and the shopping rows…"; e2e rows `Zucchero, Farina 250 g, Uova 5, Burro, Àcini` |
| | Sorting function | yes | `recipe-view.test.ts` "returns a sorted copy and leaves the input as it was" |
| Ingredient lines (modified) | existing scenarios | yes | the existing tests, including e2e "the ingredient lines, in order…", still pass |
| Ingredient groups (modified) | existing scenarios | yes | existing subheading, group-back and escaping tests pass |

### Quality
- `sortedByName` is a pure helper (a copy, stable, reuses `byName`). It adds no dependency and no duplicated logic.
- The sort happens at display time only. The `getRecipe` result, the import and the shopping list are untouched, as `design.md` says.
- The `grouped` derived value replaces the inline `some(...)`, so the shopping-list button and the sort share one condition. The change stays in scope.
- README updates match task 3.1: the Description sentence and the "Groups" bullet.

### Blocking findings
None.

### Non-blocking notes
1. The scenario "Quantities and notes follow their line" says the servings control still rescales each line after reordering. No test changes the servings on a reordered group. The rescale path (`line` → `amount`) is untouched, so the risk is low.
2. The scenario "Same ingredient twice in a group" is tested at helper level (unit) and over HTTP (e2e). There is no page-level unit test for it. This is acceptable.
3. The README wording "(sorted by name inside each group)" in the Description is one long line, consistent with the surrounding file. Prettier passes.
