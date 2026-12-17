# Evaluation: card-index-wood

## Iteration 1 — 2026-12-17 — PASS

### Alignment
- Proposal, design, delta specs and tasks agree. The values are `#775438` and `#d3c6ae`, and both surfaces keep their geometry.
- `openspec validate card-index-wood --strict` passes.
- The `card-index` delta modifies "Card index appearance" and keeps its original sentences. The `cookbook-home` requirement "Top view colours" is new, and no existing requirement duplicates it.
- ADR 0003 (cream and warm browns, paper look) still holds. The main specs do not mention the top view's lines or its colours, so nothing contradicts them.

### Checks run
| Command | Result |
|---|---|
| `openspec validate card-index-wood --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 39 files, 398 tests passed |
| `npm run test:e2e -- e2e/home.spec.ts e2e/card-index.spec.ts` | 12 passed |
| Re-measure of `src/lib/assets/home/box.png` with a throwaway `sharp` script, opaque pixels | front body `#775438`, card edges `#d3c6ae`. Both match exactly. |
| `git status --short` after all runs | clean |

### Completeness
Tasks: 9/9 ticked. Tasks 1.1 to 3.2 are verified in the code and by the checks above. Task 3.3 is a manual visual check of the built app, and I did not run it.
Requirements: 2/2 implemented. These are "Card index appearance" and "Top view colours".

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Card index appearance | Box colours defined once | Yes | `src/app.css:8-9` defines both properties. `src/routes/schedario/+page.svelte:136,138` uses `var(--box-wood)` and `var(--box-cream)`. The test at `src/app.css.test.ts:117-132` checks the values and the use of both properties. It also checks that `.box` holds no `#…` or `rgb(…)` value. `--dim: rgb(…)` is outside the `.box` rule, so it is correctly left out. |
| Card index appearance | Text readable on the inside | Yes | `src/app.css.test.ts:120` asserts a contrast of at least 4.5:1 between `--color-ink` and `--box-cream`. The test passes. |
| Card index appearance | Box and scroll (manual) | Not run | `README.md:279-281`, "Box and scroll", is updated. I did not run the manual step in a browser. |
| Top view colours | Top view uses the box colours | Yes | `src/routes/+page.svelte:201-202` uses `var(--box-wood)` and `var(--box-cream)`. The `repeating-linear-gradient` is gone. The test at `src/app.css.test.ts:117-132` checks the `.top-view` rule and that the file has no `repeating-linear-gradient`. The existing home test, which forbids `#…` and `rgb(…)` in the page, still passes. |
| Top view colours | Wood and cream at the end of the zoom (manual) | Not run | `README.md:240-243`, "Open and land", is updated. The frame width (0.5rem) and the geometry are unchanged, and the two surfaces use the same properties. I did not run the step in a browser. |

The main-spec requirements this change does not modify still hold. The e2e tests for the home and the card index pass. The diff touches no markup, behaviour or animation.

### Quality
- The diff is minimal: two properties, two rules and one test. The only other changes are the README and the change artifacts.
- No dead code was left behind. The `color-mix` and the gradient are removed.
- `--color-line` is still used by the dividers, borders and menus. It is no longer read for the box or the top view.
- The test is compact and reuses the `color` and `contrast` helpers. The rule regex `\n\t<selector>\s*{…}` correctly isolates the top-level `.box` and `.top-view` rules.
- No dependency was added. The git status is clean.

### Blocking findings
None.

### Non-blocking notes
1. The task asks to check that the new test fails before the rule changes. I did not repeat that check, because the Evaluator may not modify files. The test asserts `var(--box-…)` in the rules, which the old code did not contain, so it would have failed.
2. The two manual scenarios, the visual look at 1280 px and 360 px with no flash at the landing, are not covered by automated tests. They stay for the human's manual check from `README.md`.
3. In `src/routes/+page.svelte:194`, the new comment on `.top-view` is a single long line (more than 100 characters). Prettier accepts it, so it is only a readability nit.
