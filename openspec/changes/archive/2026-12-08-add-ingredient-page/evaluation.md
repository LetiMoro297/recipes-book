# Evaluation: add-ingredient-page

## Iteration 1 — 2026-12-08 — PASS

### Alignment
The proposal, design, tasks and the four delta specs agree with each other. The `site-layout` and `site-urls` deltas only change the sentences that said the ingredient page answers 404. They keep the recipe-page 404 and the other scenarios of the main specs. `ingredient-page` and `site-labels` are new, so nothing is duplicated. The page follows ADR 0003 (diet colours, paper look). The design adds no runtime dependency, and none was added.

### Checks run
| Command | Result |
|---|---|
| `openspec validate add-ingredient-page --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 23 files, 228 tests pass |
| `npm run test:e2e -- e2e/ingredient-page.spec.ts e2e/home.spec.ts e2e/site.spec.ts` | 28 passed |
| `git status --short` after all runs | clean |

### Completeness
Tasks: 10/10, each one verified in the code. Requirements: 12/12 (10 in `ingredient-page`, 2 in `site-labels`), plus the modified `site-layout` and `site-urls`.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Route | Existing, Unknown, Names are text | yes | `+page.server.ts`, `+page.svelte:19-27`; e2e `ingredient-page.spec.ts:61,71,79`; `page.test.ts` |
| Route | Reflects the database | yes | e2e `:235`, which re-imports while the server runs |
| Page order | Full ingredient | yes | e2e `:87`; component test "shows every part in order" |
| Photo | With / Without a photo | yes | `+page.svelte:30-39`; e2e `:104` (the photo URL answers 200, the placeholder is `aria-hidden`); `page.test.ts` checks there is no `http(s)://` |
| Category and diet | Vegan, Vegetarian, None | yes | `+page.svelte:41-44`; e2e `:113` |
| Name and description | Present, Absent | yes | e2e `:128`; `page.test.ts` |
| Cost | Levels | yes | `costLevel`, `+page.svelte:47-52`; e2e `:128` checks 1/2/3 emphasised out of 3 and the texts |
| Season | Months, All year, any written order | yes | `seasonCells`; e2e `:143,161` (6-7-8 and [12,1]); `ingredient-view.test.ts` |
| Origin | Italy first, Written order, More than three, Exactly three, No origin | yes | `visibleOrigin`; e2e `:167`; `ingredient-view.test.ts` |
| Allergens | EU order, None | yes | `orderAllergens`; e2e `:184` |
| Recipes | Listed, Several lines, Other recipes, No recipe | yes | `catalog.ts getIngredient` (`selectDistinct` plus `byName`); e2e `:193,205`; `catalog.test.ts` |
| Look | Nothing from outside | yes | e2e `:211` follows the stylesheets and `url()` references |
| site-labels | All 6 scenarios | yes | `labels.test.ts`; the `Record` types over the code lists mean a missing code fails `npm run check` |
| site-layout / site-urls | Pages of the next changes, Ingredient path is served | yes | `home.spec.ts:29`; e2e `:227` |
| Manual scenarios | Square crop, Accent colours, Dimming, Collapsed, Look and layout | steps written | README "Ingredient page" has one bullet per scenario, as the specs require |

### Quality
- The code follows `design.md` D1 to D9: pure presentation rules in `ingredient-view.ts`, labels in `src/lib/` with no server imports, `getIngredient` takes `db` as a parameter, and styles are scoped and use only `app.css` tokens.
- Moving the fixture helpers to `e2e/support.ts` leaves `site.spec.ts` unchanged in behaviour (it still passes).
- The README description and manual steps are updated. There are no duplicates, dead code or out-of-scope changes.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/labels.ts:4-7`: `dietLabel` indexes with `diet as 'vegan' | 'vegetarian'`. It works, but a `Partial<Record<Diet, [string, string]>>` table would avoid the cast.
2. `+page.svelte` (`.cost span span { opacity: 0.3 }`): the dimmed euro signs are low-contrast on the cream background. Whether they are "dimmed but still visible" is only checked by the manual step in `README.md`.
3. The `.sr-only` class is defined inside this component. The recipe page will need the same class, so it may belong in `app.css` then. It is not required now.
