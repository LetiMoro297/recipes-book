# Evaluation: shopping-list

## Iteration 1 — 2026-12-20 — PASS

### Alignment
The proposal, design, tasks and delta spec agree with each other. The new `shopping-list` capability does not contradict or repeat anything in `recipe-page`, `ingredient-list` or `site-labels`. The change follows ADR 0003: it adds no motion, and its colours come only from `src/app.css` custom properties. It also follows ADR 0002: it does not change the content format.

### Checks run
| Command | Result |
|---|---|
| `openspec validate shopping-list --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 448/448 passed |
| `npm run test:e2e -- e2e/recipe-page.spec.ts` | 16/16 passed |
| `git status` | clean |

### Completeness
Tasks: 10/10. Requirements: 9/9.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Button | Recipe with groups | ✓ | `+page.svelte:129-158`; `page.test.ts` "has the button under the heading…"; e2e "the shopping list…" |
| Button | Recipe without groups | ✓ | `+page.svelte:129`; `page.test.ts` "has neither…"; e2e (`torta`) |
| Button | Only step groups | ✓ | `page.test.ts` "has neither…" (step groups case) |
| Rows | One row per ingredient in order | ✓ | `shopping-list.ts:16-19`; `shopping-list.test.ts`; `page.test.ts` "one plain row…" |
| Summed | Same unit summed | ✓ | `shopping-list.ts:21-24`; unit test; e2e "Uova 3" |
| Summed | Plural of the sum | ✓ | unit test "Sale 2 cucchiai" |
| Summed | Rounded once | ✓ | `shopping-list.ts:29-31`; unit test "0,5 g" |
| Joined | Two units | ✓ | unit test |
| Joined | Unit and no unit | ✓ | unit test "Limone 1 + 2 fette" |
| No quantity | Only without quantity | ✓ | `shopping-list.ts:20`; unit test |
| No quantity | Mixed | ✓ | unit test "Sale 1 pizzico" |
| Servings | Server-rendered default | ✓ | `+page.svelte:33`; `page.test.ts` "Farina 400 g" |
| Servings | Rescaled | ✓ | unit test (2 → 200 g, 6 → 600 g) |
| Closing | Markup | ✓ | `+page.svelte:136-148`; `page.test.ts` "closes with ✕…" |
| Closing | Closing and opening (manual) | manual | `README.md` Manual steps, "Shopping list" |
| Look | Rules in the component | ✓ | `+page.svelte` style; `page.test.ts` "draws the sheet in CSS…" |
| Look | Look (manual) | manual | `README.md` Manual steps |
| Code | One definition | ✓ | `labels.ts:19-20`; `page.test.ts` "defines the texts once…" |

The `recipe-page` requirements this change does not modify still hold. The page's `amount()` now uses `formatAmount`, and the existing servings and ingredient tests pass. The grouped-ingredients test was updated to look for the line links, because the sheet now also contains the ingredient names; that update is correct.

### Quality
The code follows `design.md`: one pure function keyed by id and unit name, sums scaled once, a popover with `ontoggle` focus as in `SiteMenu.svelte`, and CSS only. The code is short and idiomatic. There is no dead code and no new dependency. The quantity formatting that used to be repeated in the page now sits once in `formatAmount`. All custom properties used exist: `--color-*` at the top of `app.css`, and `--accent` / `--accent-soft` through `[data-diet]`, as elsewhere on this page. The diff stays within the scope listed in the proposal.

### Blocking findings
None.

### Non-blocking notes
1. The "One definition" test (`page.test.ts`, "defines the texts once…") looks only for the exact text `Lista della spesa`, and that check is case-sensitive. A second copy of "Chiudi la lista della spesa" written elsewhere in `src/` would not be caught. Adding a second check for that text would close the gap.
2. No test checks that the close button gets focus when the sheet opens. No scenario requires it as an automated check, so it rests only on the code (`+page.svelte`, `ontoggle`). The manual step in the README could mention it.
3. The look (holes through the mask, torn edge, text sitting on the rules) cannot be checked by an agent. The human must check it by hand before merging, as `design.md` "Risks" says.
