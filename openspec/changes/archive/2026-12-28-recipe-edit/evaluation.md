## Iteration 1 — 2026-12-28 — FAIL

One small blocking finding (dead code). I found no behaviour defect.

### Alignment
Proposal, delta specs, design, tasks and ADR 0009 agree. No delta contradicts an accepted ADR. See the first non-blocking note for two main-spec sentences.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-edit --strict` | valid |
| `npm run lint` | no errors reported |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 92 files, 991 tests passed |
| e2e `edit-recipe` | 5 passed |
| e2e `add-wizard` | 14 passed |
| e2e `recipe-page` | 17 passed |
| e2e `access` | 13 passed |
| `tests/e2e/browser/edit-recipe.spec.ts` | **not run** (agents cannot); read only, plus lint and types |
| `git status` | clean |

### Completeness
Tasks: 16/16. Requirements: 22/22.

### Scenarios
Test files: `save` = `src/routes/modifica/save.test.ts`, `page` = `src/routes/modifica/page.test.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can edit | Levels; Save without the level | yes | `sign-in.ts:98`; `guard.test.ts:7`, e2e `edit-recipe:69,141` |
| Edit addresses | Statuses | yes | `modifica/…/+layout.server.ts`; `page:50`, e2e `:85` |
| Summary filled | Every field; Nothing changed, saved | yes | `stored.ts:21`; `stored.test.ts:8`, `save:112` |
| Same screens | A question; Links | yes | `flow.ts:76`; `page:71`, `screens.test.ts` (edit links) |
| Return to summary | One answer; Groups on; New ingredient | yes | `flow.ts:144`; `flow.test.ts` `editing` |
| Any order | Reach; Incomplete save | yes | `wizard-state.svelte.ts:113`; `wizard-state.test.ts` `edit state`, `save:188` |
| Unsaved changes | Restored; Put back; Apart from adding; Damaged | yes | `wizard-state.svelte.ts:153`, `draft-store.ts:134`; `edit state` |
| Cancelling | Confirmed; Not confirmed | yes | `SummaryScreen.svelte:63`; `screens.test.ts:737`, browser `:99` (not run) |
| Saving | Changed; Wrong; Failure; Ingredient meanwhile | yes | `save.ts:156`; `save:125,188,363,380` |
| Address and author | New title; Another's title | yes | `save.ts:121`; `save:231,244` |
| Photo | Kept; Added/replaced; Removed; Undone; Wrong | yes | `save.ts:144`; `save:258-291`, `screens.test.ts:755` |
| Concurrent save | Second; Same moment; Old changes; Starting again; Bad version | yes | `save.ts:113,167,179`; `save:205,312,324,347`, `edit state`, browser `:123` (not run) |
| Without an answer | Over limit; After save | yes | `form.ts`; e2e `:141`, `edit state` |
| activity-log | Recorded; Nothing recorded | yes | `save.ts:114`; `save:125,312` |
| back-button | Parent; Parent of edit; 2 manual | yes | `urls.ts:30`; `urls.test.ts` |
| browser-tests | 4 scenarios | written, not run | `tests/e2e/browser/edit-recipe.spec.ts` |
| content-add-core | 3 scenarios | yes | `check.ts:71`; check tests |
| recipe-page | By level; Look (manual) | yes | `ricette/[id]/+page.svelte:96`; `page.test.ts:94`, `manual-steps.md` |
| recipe-schema | Existing database; Growing | yes | `drizzle/0011`; `migrate.test.ts:145`, `save:180` |
| site-urls | Paths built | yes | `urls.ts:46`; `urls.test.ts` |
| user-levels | Who can add; Change at once; Editing taken away | yes | `session.ts:55`; `session.test.ts`, e2e `:156` |
| yaml-backup | Removed in between | yes | `export.ts:144`; `backup.test.ts:253` |

### Quality
The code follows `design.md` and the conventions. Adding and editing share the screens, parser and check. No new dependencies. The one exception is below.

### Blocking findings
1. **[quality]** `src/lib/add-content/draft-store.ts:113`: `saveDraft` is now dead production code.
   - **What happens:** its only production caller was `WizardState.move`, which now calls `saveSlot` directly. Only `draft-store.test.ts` still uses it.
   - **Expected:** no dead code. Remove it and have the tests store through `saveSlot(storage, draftKey(kind), { draft })`, or keep a real caller.
   - **Reproduce:** `grep -rnw saveDraft src` finds only the definition and the test. `git grep -n "saveDraft(" session/20261228-1449 -- src` shows the former caller, `wizard-state.svelte.ts:43`.

### Non-blocking notes
- **Main-spec wording:**
  - `content-add-save` still says "Nothing existing SHALL ever be overwritten".
  - `site-add-wizard` "One write seam" is about adding only. Its static test does not scan `src/routes/modifica/`, although nothing there writes directly today.
- **Restored changes and old values** (found by reading, not run): a restored slot goes through `sanitizeDraft`, which drops a value that is no longer allowed. If an optional stored answer breaks a limit introduced later, then after leaving and reopening a changed edit, saving removes it without an error. `design.md` asks for this sanitizing, but also says such values are not silently dropped.
- **Browser coverage:** the click-to-cancel wiring and clearing the slot after a successful save are tested end to end only in the browser file, which has not been run.

Temporary files: none left

## Iteration 2 — 2026-12-28 — PASS

### Alignment
The proposal, delta specs, design, tasks and ADR 0009 agree with each other. The main-spec statements the change makes stale are covered by deltas, for example "`edit` SHALL allow the same as `add`" in `user-levels`. I found no contradiction or duplicate requirement.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-edit --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 991/991 pass (92 files) |
| `npm run test:e2e -- tests/e2e/edit-recipe.spec.ts` | 5/5 pass |
| `npm run test:e2e -- tests/e2e/add-wizard.spec.ts` | 14/14 pass |
| `npm run test:e2e -- tests/e2e/recipe-page.spec.ts` | 17/17 pass |
| `git status --short` | clean |

Not run:
- `tests/e2e/browser/edit-recipe.spec.ts`: agents cannot start a browser, so I checked it by reading, lint and types.
- `access.spec.ts`: task 5.2 names it, but it covers none of the change's scenarios.

### Completeness
Tasks: 16/16. Requirements: all implemented, in `recipe-edit` and the other delta specs.

### Scenarios
Test files: `save` is `src/routes/modifica/save.test.ts`, `e2e` is `tests/e2e/edit-recipe.spec.ts`, `browser` is `tests/e2e/browser/edit-recipe.spec.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can edit | Levels; Save without the level | yes | `sign-in.ts` `requireCanEdit`; `guard.test.ts:7`, e2e:69, e2e:141 |
| Edit addresses | Statuses | yes | routes under `/modifica`; `page.test.ts:50`, e2e:85 |
| Summary filled | Every field; Nothing changed, saved | yes | `stored.ts`; `page.test.ts:71`, `stored.test.ts:8`, save:112 |
| Same screens | A question; Links | yes | `FlowPage.svelte`, `flow.ts` path functions; `screens.test.ts:670-709` |
| Return to the summary | One answer; Groups on; New ingredient | yes | `flow.ts:144-157`; `flow.test.ts:314,323` |
| Any order | Reach; Incomplete save | yes | `flow.ts:160-162`; `wizard-state.test.ts:310`, save:188 |
| Unsaved changes | Restored; Put back; Apart from adding; Damaged slot | yes | `draft-store.ts:124-158`, `EditState`; `wizard-state.test.ts:251-303` |
| Cancelling | Confirmed; Not confirmed | yes | `SummaryScreen.svelte:63-73`; `screens.test.ts:737`, browser:99 |
| Saving | Changed; Wrong answers; Failure; Ingredient meanwhile | yes | `save.ts:102-182`; save:125,188,363,380 |
| Address and author | New title; Title of another | yes | `save.ts` `editStatements`; save:231,244, e2e:114 |
| Photo | Kept; Added/replaced; Removed; Wrong | yes | `save.ts:111,144-147`; save:258-295, e2e:114 |
| Photo | Undone | yes | `PhotosSection.svelte`; covered in parts by `screens.test.ts:747`, `wizard-state.test.ts:53`, save:258 |
| Concurrent save | Second; Same moment; Old changes; Starting again; Bad version | yes | `save.ts:162-181`; save:205,312,324,347, `wizard-state.test.ts:251`, browser:123 |
| Without an answer | Body over the limit; After the save | yes | `form.ts`; save:220, e2e:141, browser:83-86 |
| `activity-log` | Recorded; Nothing recorded | yes | `save.ts:114-119`; save:125,312,324 |
| `recipe-version` | Existing database; Growing | yes | `drizzle/0011`; `migrate.test.ts:145`, save:180 |
| `recipe-page` | Edit link by level | yes | `ricette/[id]/+page.svelte`; `page.test.ts`, e2e:69 |
| `back-button`, `site-urls` | Parents; Paths | yes | `urls.ts`; `urls.test.ts:36,44` |
| `yaml-backup` | Removed in between | yes | `export.ts:144`; `backup.test.ts:252` |
| `content-add-*`, `site-add-wizard`, `user-levels` | Modified requirements | yes | `check.ts`; `check.test.ts:196-211`, add-wizard e2e |
| `browser-tests` | Four edit flows | written, not run | `tests/e2e/browser/edit-recipe.spec.ts` |

Manual scenarios are listed in `docs/manual-steps.md`.

### Quality
The code follows `design.md` and the conventions. Adding and editing share the screens, parser and check, with no new dependency. The docs are updated.

I also checked two suspected defects, and neither is real:
- **False "changed" state:** the stored draft has `new_ingredients: {}` and a restored or edited one does not. A script showed `sameDraft` treats them as equal.
- **Expired session during a save:** `hooks.server.ts` answers with a plain 303, so the unsaved changes are kept.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/add-content/draft-store.ts:137`: restoring unsaved changes drops values over the wizard's limits (5000 characters, 100 entries). An optional one would then be removed by the save without an error, although `design.md` says such values are not silently dropped. The first-load import does not apply these limits (`reader.ts:59`). The risk is very small: the docs say production gets no first load.
2. `src/lib/server/add-content/existing.ts:17`: `recipeExists` now duplicates `recipeVersion !== undefined`.

Temporary files: none left
