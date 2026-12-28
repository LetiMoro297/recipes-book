# Evaluation: allergens-declared

## Iteration 1 — 2026-12-28 — FAIL

### Alignment
- Proposal, design, tasks and delta specs agree with each other, and the code follows them.
- The delta specs leave main-spec scenarios in `site-add-wizard` and `card-index` that are now false (findings 1 and 2).

### Checks run
| Command | Result |
|---|---|
| `openspec validate allergens-declared --strict` | valid |
| `npm run lint` | pass (no output) |
| `npm run check` | 0 errors, 0 warnings |
| `npm run format:check` | pass |
| `npm run test:unit` | 88 files, 925 tests pass |
| `test:e2e` `add-wizard.spec.ts` | 14 pass |
| `test:e2e` `ingredient-page.spec.ts` | 15 pass |
| `test:e2e` `recipe-page.spec.ts` | 17 pass |
| `test:e2e` `card-index.spec.ts` | 6 pass |
| `test:browser` `add-recipe.spec.ts` | **not verified**: 4 failures, at least WebKit's because it is not installed in this worktree (the output I read did not show the Chromium errors). I did not install browsers. |
| `git status --short` | clean |

### Completeness
Tasks: 9/9. Requirements: 13/13.

### Scenarios
"Yes" means satisfied by the code and covered by a passing automated test, unless noted.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Field catalogue | Every file field | yes | `fields.ts:200`; `fields.test.ts:34`, `:75-85` |
| Field catalogue | Questions complete | yes | `fields.ts:200`; `fields.test.ts:84` |
| Field catalogue | Fixed options | yes | `fields.ts:206`; `fields.test.ts:94` |
| Allergens required | Light check | yes | `checkAnswer` in `fields.ts`; `fields.test.ts:166` |
| Allergens required | Server refuses missing answer | yes | `save.test.ts:159`, `submit.test.ts` (new ingredient of a recipe) |
| Declaration saved | Two new ingredients | yes | `check.ts:38`; `save.test.ts:137` |
| Origin and allergens | Origin and allergens | yes | `validate.ts:95-109`; `validate.test.ts`, full ingredient |
| Origin and allergens | Declared none | yes | `validate.test.ts:128`, `backup.test.ts:179` |
| Origin and allergens | Not stated | yes | `validate.test.ts:141`, `backup.test.ts:179` |
| Origin and allergens | None with an allergen | yes | `validate.ts:98`; `validate.test.ts:136` |
| Ingredient card content | Full ingredient | yes | `IngredientCard.svelte:34`; `IngredientCard.test.ts:40` |
| Ingredient card content | Parts without data | yes | `IngredientCard.test.ts:55` |
| Ingredient card content | Not stated | yes | `IngredientCard.test.ts:59` |
| Ingredient card content | Link to full page (manual) | code unchanged | browser tests not run |
| Ingredient page allergens | EU order | yes | `ingredient-view.ts:53`; `ingredient-page.spec.ts` |
| Ingredient page allergens | Declared none | yes | `ingredienti/[id]/page.test.ts:166` |
| Ingredient page allergens | Not stated | yes | `page.test.ts:165` |
| Ingredient page allergens | No allergens | yes | `page.test.ts:164-166` |
| Recipe allergens | Union in EU order | yes | `recipe-page.spec.ts:296` |
| Recipe allergens | No allergens | yes | `ricette/[id]/page.test.ts:192`, `catalog.test.ts:257` |
| Incomplete warning | Beside known allergens | yes | `catalog.ts:160-185`; `catalog.test.ts:257`, `page.test.ts:195` |
| Incomplete warning | No known allergen | yes | `page.test.ts:205` |
| Card warning | Incomplete recipe | yes | `IndexCard.svelte:75`; `IndexCard.test.ts:133` |
| Card warning | Complete recipe | yes | `IndexCard.test.ts:141` |
| Declared absence | Default | yes | `schema.ts:72`; `schema.test.ts:173` |
| Declared absence | Migrating with content | yes | `drizzle/0010_add_no_allergens.sql`; `migrate.test.ts:118` |
| Nessuno excludes | Switching | yes | `addPick` in `fields.ts`; `fields.test.ts:180` (function only, see notes) |
| Nessuno excludes | Summary | yes | `screens.test.ts:142` |
| Nessuno excludes | Draft stored before | yes | `flow.test.ts:96-99` |
| Allergen state texts | Warning text | yes | `labels.ts`; `labels.test.ts:43-45` |
| Declaration exported | Three states | yes | `export.ts:116-119`; `backup.test.ts:179` |

### Quality
The code follows `design.md`. The migration is a single `ALTER TABLE ... ADD`, there are no new dependencies and no changes outside the scope, and `docs/content.md` and the template are updated.

### Blocking findings
1. [spec] `openspec/specs/site-add-wizard/spec.md:37-38` and `:45-46`: two scenarios the change does not modify are now false.
   - **What happens:** both treat an ingredient draft with `category`, `cost` and `diet` but no `allergens` as complete, and expect `firstOpen` to be `riepilogo`. With `allergens` required, an ingredient draft alone stays at `allergens`, and a recipe stays at `new_ingredients`.
   - **Expected:** the `site-add-wizard` delta modifies "Flow navigation", or whichever requirement holds these scenarios, so that a complete draft includes `allergens`.
   - **Reproduce:** `src/lib/add-content/flow.test.ts:96-99` asserts that such a draft opens at `allergens`. The same file had to add `allergens: ['none']` to its `complete` and `described` drafts.
2. [spec] `openspec/specs/card-index/spec.md:132-134`: the scenario "Parts left out without data" is now false in one case.
   - **What happens:** it says a recipe with "no ingredient with allergens" has a card without "Allergeni". If one of those ingredients is not stated, the card shows "Allergeni incompleti: non indicati per …" (`src/lib/IndexCard.svelte:75-77`).
   - **Expected:** the `card-index` delta modifies the scenario, for example to "every ingredient declared without allergens", as the `recipe-page` delta does for its "No allergens" scenario.
   - **Reproduce:** `src/lib/IndexCard.test.ts:140` asserts that a card with no allergens and an unstated "Sale" contains the warning.

### Non-blocking notes
- `openspec/specs/content-add-core/spec.md:119`: "allergens none" meant no value. It can now be read as `['none']`, which would write `allergens: [none]` and contradict the expected text on line 120. Reword it to "no allergens answered" while fixing the findings above.
- No automated test covers the wiring of `exclusive` from `FieldScreen.svelte` to `ChoicesInput.svelte`; only `addPick` is tested. Removing `exclusive={field.exclusive}` would probably go unnoticed.
- `src/lib/server/catalog.ts:163-167` passes `[i.id]` as a stand-in for the allergen list to `allergenState`. It works, but reads oddly.
- The browser test `add-recipe.spec.ts` still needs a run where the browsers are installed.

Temporary files: none left
