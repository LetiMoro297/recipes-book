## Iteration 1 — 2026-12-29 — PASS

### Alignment
- Proposal, delta specs, design, tasks and ADR 0010 agree with each other and with ADR 0009.
- The MODIFIED requirements keep every scenario of the main specs.
- I found no contradiction or duplication with existing requirements. One stale sentence is noted below.

### Checks run
| Command | Result |
|---|---|
| `npx openspec validate ingredient-edit --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 1021/1021, 93 files |
| `npm run test:e2e -- tests/e2e/edit-ingredient.spec.ts` | 4/4 |
| `npm run test:e2e -- tests/e2e/edit-recipe.spec.ts` | 5/5 |
| `npm run test:e2e -- tests/e2e/ingredient-page.spec.ts` | 15/15 |
| `npm run test:e2e -- tests/e2e/add-wizard.spec.ts` | 14/14 |
| `tests/e2e/browser/edit-ingredient.spec.ts` | **not run** (no browser in the sandbox); checked by reading, lint and types |

`git status` was clean after the runs.

### Completeness
Tasks: 13/13. Requirements: 23/23.

### Scenarios
Test files: **SI** = `src/routes/modifica/save-ingredient.test.ts`, **PT** = `src/routes/modifica/page.test.ts`, **E2E** = `tests/e2e/edit-ingredient.spec.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can edit | Levels; Save without the level | yes | `requireCanEdit` in the `/modifica` load and action files; E2E:56, `guard.test.ts:7` |
| Edit addresses | Statuses | yes | `[step]/+page.server.ts`; E2E:73, PT:103 |
| Summary filled | Every field | yes | `stored.ts` `ingredientDraftOf`; `stored.test.ts:86`, PT:118, summary tests in `screens.test.ts:140` |
| Summary filled | Nothing changed; Allergens never stated | yes | SI:97, SI:146, `stored.test.ts:120` |
| Same screens | One answer changed; A question | yes | `flowLabel` in `wizard.ts`; PT:118, browser test |
| Unsaved changes | Restored; Put back; Apart | yes | `draft-store.ts:146`; `wizard-state.test.ts:228`, `:238` |
| Cancelling | Confirmed; Not confirmed | yes | `FlowPage.svelte:36-40`; shared `screens.test.ts:737`, `urls.test.ts` for the target (see note 1) |
| Saving | Changed; Recipes follow; Wrong answers; Failure | yes | `save.ts:250`; SI:108, :133, :146, :302 |
| Name | Other's name; Own name; Taken meanwhile | yes | `check.ts:92-112`; SI:179, :187, :289, `check.test.ts:247` |
| Address stays | New name; Line typed | yes | SI:187, :198, E2E:89 |
| Photo | Kept; Added and replaced; Removed; Wrong | yes | SI:212, :228, E2E:89, `screens.test.ts:747` |
| Concurrent save | Second; Same moment; Version wrong | yes | SI:255, :278, :161, :262 (5 calls at most) |
| Without an answer | Over the limit; After the save | yes | SI:170, `wizard-state.test.ts:238` |
| Activity log | Edited; Nothing recorded | yes | SI:97, :255, :146 |
| Back button | All four | yes | `urls.ts:41-47`, `urls.test.ts`; manual steps for the manual ones |
| Browser tests | Answer and photo | by reading | `tests/e2e/browser/edit-ingredient.spec.ts` |
| Names not confusable | Name of a renamed ingredient | yes | `check.ts:97`; `check.test.ts:236` |
| Existing ids | All three | yes | existing tests in `check.test.ts` |
| Ingredient page link | By level; Look on phone (manual) | yes | `+page.svelte:26-29`; `page.test.ts:193`, E2E:56, manual step 9 |
| Recipe edit addresses | Statuses | yes | `edit-recipe.spec.ts` |
| Ingredient version | Existing database; Growing | yes | `schema.test.ts:547`, `migrate.test.ts:145`, SI:97 |
| One write seam | No file writes | yes | existing unit test passes |
| Ingredient edit paths | Paths built | yes | `urls.test.ts` |
| Levels | All three | yes | `guard.test.ts`, existing level tests |

### Quality
- The code follows `design.md`: the same routes branch on the kind, with no duplicated screens.
- The draft function is shared with the backup export, and the child inserts with `contentStatements`.
- There is no new dependency, dead code or out-of-scope change.
- The docs are updated.

### Blocking findings
None.

### Non-blocking notes
1. No unit or HTTP test runs the cancel of an **ingredient** edit (`FlowPage.svelte:39`). `urls.test.ts` checks `itemPath`, but would not catch `FlowPage` going back to `recipePath`. The new browser test does not cover cancel either. The confirmation itself is shared with the recipe edit.
2. `openspec/specs/content-add-save/spec.md:33` still says "saving an edit is in capability `recipe-edit`". It could also name `ingredient-edit`.
3. `src/lib/urls.ts:42-43`: there is no blank line before `editedPath`, which is also declared after `parentPath`, the function that uses it.
4. `src/lib/server/add-content/save.ts:77`: the edited doc comment line was not rewrapped and is much longer than the lines around it.

Temporary files: none left
