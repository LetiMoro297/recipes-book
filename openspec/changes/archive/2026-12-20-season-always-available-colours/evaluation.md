## Iteration 1 — 2026-12-20 — PASS

### Alignment
- The proposal, the delta spec, `design.md` and `tasks.md` agree with each other. The values in `design.md` match `src/app.css` exactly.
- The delta MODIFIED block restates the whole "Season strip" requirement from `openspec/specs/ingredient-page/spec.md:137`. It keeps the four existing scenarios and rewrites "Strip highlighted (manual)" without the old "in the diet accent colour" wording. It adds no duplicate and contradicts no other requirement. "Season all year" is untouched, as the proposal says.
- No ADR in `docs/adr` concerns this change.

### Checks run
| Command | Result |
|---|---|
| `openspec validate season-always-available-colours --strict` | valid |
| `npm run lint` | 0 errors |
| `npm run format:check` | all files formatted |
| `npm run check` | 0 errors, 0 warnings, 1055 files |
| `npm run test:unit` | 45 files, 486 tests passed |
| `npm run test:e2e -- e2e/ingredient-page.spec.ts` | 16 passed |
| WCAG ratio, `--diet-*-ink` on `--diet-*-soft` | vegan 4.598, vegetarian 4.632, none 4.653 (all ≥ 4.5) |
| WCAG ratio, old `--accent` on `--accent-soft` (for comparison) | 4.25, 2.61, 3.62 (all fail, so the new token is needed) |
| `git status --short` | clean |

### Completeness
Tasks: 7/8. Task 1.5 is the manual browser check, left unticked on purpose. Requirements: 1/1.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Season strip | Season months | yes | The markup is unchanged. The e2e test at `e2e/ingredient-page.spec.ts:144` passes. |
| Season strip | Months in any written order | yes | Same e2e test; `seasonCells` is untouched. |
| Season strip | Strip highlighted (manual) | yes, from code | `.season li.on` is shared by all 12 cells for an ingredient without months (`+page.svelte:139`). README step updated at `README.md:220-222`. |
| Season strip | Label colour of selected months (manual) | yes, from code | `+page.svelte:142` has `color: var(--accent-ink)`. The base rule at `:134-138` keeps the dimmed ink for unselected cells. Border, background and weight are unchanged (diff is one line). |
| Season strip | Label colour without months (manual) | yes, from code | Same rule, and the e2e test at `:161` confirms all 12 cells get `.on`. |
| Season strip | Colour follows the diet (manual) | yes, from code | `<article data-diet=…>` wraps the strip (`+page.svelte:34`). `src/app.css:82-98` sets `--accent-ink` per diet: `#2d7438` green, `#576e18` olive, `#994425` terracotta. The default for an unknown diet is none. |
| Season strip | Contrast of the selected labels | yes | The three ratios are computed above. |

### Quality
- The change follows `design.md`: only the text colour changes, three new diet tokens, and `--accent-ink` set in each `data-diet` rule next to `--accent` and `--accent-soft`.
- There is no markup or data change, no new dependency, and no dead code.
- Nothing is changed outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. Task 1.1 in `tasks.md` still says "the diet accent", but task 1.3 and the code use `--accent-ink`: historical wording from the plan revisions.
2. The README step at `README.md:220-222` has an awkward line wrap.
3. The scenario "Colour follows the diet (manual)" points to a README step that only says "the darker shade of the diet colour"; the README could name the three hues.
4. Task 1.5 (the manual browser check) is still open and left to the human.
