# Evaluation: card-link-contrast

## Iteration 1 — 2026-12-28 — PASS

### Alignment
The proposal, design, tasks and the two delta specs agree with each other. The delta specs don't duplicate or contradict a main requirement, and they fit ADR 0003. `ingredient-page` "Season strip label colour" uses the same tokens for a different element. One wording point is in the non-blocking notes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate card-link-contrast --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 88 files, 886 tests passed |
| End-to-end tests | not run: no e2e file covers these style scenarios |
| Browser tests | not run (agents don't run them on their own) |
| `git status --porcelain` | clean |

### Completeness
Tasks: 2/2. Requirements: 2/2.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Card link colour | Link colour | yes | `src/lib/IndexCard.svelte:121`, `src/app.css.test.ts:46-54` |
| Card link colour | Contrast for the three diets | yes | vegan 4.60, vegetarian 4.63, none 4.65; `src/app.css.test.ts:42-45` |
| Ingredient card link colour | Link colour | yes | `src/lib/IngredientCard.svelte:88`, `src/app.css.test.ts:46-54` |
| Ingredient card link colour | Contrast for the three diets | yes | same values and test |

The ratios were recomputed separately from the test. The old `--accent` values give 4.25, 2.61 and 3.62, as the proposal says. The scoped link rules take precedence over the global `a` rule in `src/app.css:65`, and no other rule overrides the colour. Not checked visually in a browser.

### Quality
The code follows `design.md`: two one-line colour changes and one test next to the other colour checks. No new dependencies, dead code or changes outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. Ingredient names on the terracotta recipe card are still below 4.5:1. The links at `src/lib/IndexCard.svelte:31` take the global `a` colour `--color-accent` (`#9c4a2a`): about 4.36:1 on `--diet-none-soft` (`#f4d3c0`), about 4.9:1 on the other two. Out of scope and predates the change.
2. `openspec/specs/card-index/spec.md`, "Card paper look", says the card's accents are in the strong diet colour; the new requirement puts the link in the dark shade. It reads as a specific exception, not a contradiction.
