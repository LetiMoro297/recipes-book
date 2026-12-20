## Iteration 1 — 2026-12-20 — PASS

### Alignment
- Proposal, delta spec, design and tasks agree with each other. Every scenario in the delta spec has a matching task.
- The delta spec modifies two main-spec requirements, "Ingredient lines" and "Ingredient order in groups". It contains each requirement in full. The old "Without groups the lines keep the order written" sentence and the old "No groups" scenario are replaced, so nothing contradicts or duplicates the main spec.
- The change reuses `sortedByName` and the `byName` collator from `sort-ingredients-in-groups`, as the design says. No ADR is affected.
- No other main spec or document says that recipes without groups keep the written order. I searched README, specs, docs and content.

### Checks run
| Command | Result |
|---|---|
| `openspec validate sort-ingredients-without-groups --strict` | valid |
| `npm run lint` | no output (printed nothing, so I did not see an exit code) |
| `npm run format:check` | all files use Prettier style |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 487 tests, all pass |
| `npm run test:e2e -- e2e/recipe-page.spec.ts` | 17 of 17 pass |
| `git status --short` | clean |

### Completeness
Tasks: 5/5. Requirements: 2/2.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Ingredient lines | Lines written out of order | yes | `+page.svelte:165` sorts every run. e2e `recipe-page.spec.ts:274` expects Aglio 6 spicchi, Aglio 1 spicchio tritato, Pasta 500 g, Sale, Uova 2 sbattute. |
| Ingredient lines | Line with quantity and unit, Line parts in order, Several lines of one ingredient, Ingredient links are served | yes | Existing tests, unchanged and passing. Their fixtures are already alphabetical. |
| Ingredient order in groups | No groups | yes | `page.test.ts:310` expects `['Aglio','Sale']` and no `<h3`. |
| Ingredient order in groups | No groups, same ingredient twice | yes | `page.test.ts:318` expects `['Aglio','Uova','Uova']` and quantities `['1','2','3']`. |
| Ingredient order in groups | Unsorted lines in two groups, Accents and case, Groups keep the order written, Group back after another, Same ingredient twice in a group, Quantities and notes follow their line, Steps and shopping list unchanged, Sorting function | yes | These are unchanged and still covered by the existing unit and e2e tests (e2e `:216`). |

### Quality
- The code change is one line in `+page.svelte`. `{#each grouped ? sortedByName(run.items) : run.items}` becomes `{#each sortedByName(run.items)}`. The `grouped` const is still used for the shopping list button at line 132, so it is not dead code. The comment at line 35 was updated.
- Sorting stays in the view. `shoppingList(recipe.ingredients, …)` still gets the original order, as the spec requires.
- Nothing changed outside the scope. The README wording is accurate: the page sorts, and the file keeps the order written.
- No new dependencies.

### Blocking findings
None.

### Non-blocking notes
1. `content/templates/recipe.yaml:61` says "The same ingredient may appear on several lines. The order is kept." It is still true for the file, and `tasks.md` 3.1 says to reword it only if it speaks of the page. I left it as is. `content/recipes/pasta-aglio-olio.yaml:37` has the same wording.
2. `npm run lint` printed nothing, so I could not confirm its exit code. Svelte-check, format and tests all pass.
