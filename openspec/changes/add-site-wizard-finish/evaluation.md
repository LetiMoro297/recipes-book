## Iteration 1 — 2026-12-22 — PASS

### Alignment
- The proposal, delta spec, design and tasks agree with each other.
- The MODIFIED and REMOVED requirement names match `openspec/specs/site-add-wizard/spec.md`. The removed "Summary screen" requirement is the only place that still mentions "non è ancora disponibile"; it goes away on archive.
- No ADR is contradicted. The change adds no write seam: `grep` finds no `node:fs` under `src/routes/aggiungi` or `src/lib/add-content`, and a test covers that.

### Checks run
| Command | Result |
|---|---|
| `openspec validate add-site-wizard-finish --strict` | valid |
| `npm run lint` | clean |
| `npm run format:check` | clean |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 69 files, 769 tests passed |
| `npm run test:e2e -- e2e/add-wizard.spec.ts` | 11 passed |
| `git status` after the checks | clean |

### Completeness
Tasks: 11/11. Requirements: 11/11 (7 added, 4 modified).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Flow of screens | Ingredient, recipe, recipe with new ingredient, same questions, done and reachable | yes | `flow.ts` (`flowOf` inserts `create` when `pendingOf(draft)` is non-empty); `flow.test.ts` |
| Navigation through the flow | Next and previous, reachable, value outside the choices, summary waits | yes | `flow.ts` (`isDone` case `create`); `flow.test.ts` |
| Screen types extend the flow | Every type has a component, every screen renders | yes | `screens.ts` map; `screens.test.ts` ("one component per screen type"); `page.test.ts` |
| A stored draft is not trusted | Damaged slot, lists, ingredient drafts, over the limits, restored | yes | `draft-store.ts` (`keptAnswers`, `.slice(maxEntries)`, text limit); `draft-store.test.ts` |
| Ingredient save | Saved, same id, not valid, wrong place | yes | action in `[step]/+page.server.ts`; `save.test.ts` and e2e |
| Errors link to the screen | Link, entry error, manual draft kept | yes | `PageError.entry`, `pageErrors(…, pending)`; `screens.test.ts:139`, `:427`; manual step in docs |
| Entry addresses | Statuses, reach, reach of a new ingredient, typed address (manual) | yes | entry `+page.server.ts` (`createdFields`), `redirectTarget`; `save.test.ts:244`, `wizard-state.test.ts`, e2e test 9 |
| Lists in the summary | Lists, nothing written, linked errors | yes | `SummaryScreen.svelte`, `createdRows`; `screens.test.ts:163`, `:198`, `:209` |
| Summary of the answers | Rows, groups answers, recipe form | yes | `wizard.ts` `summaryRows`; `screens.test.ts:127`; e2e test 4 |
| Created ingredients screen | Two pending, all described | yes | `CreateScreen.svelte`; `screens.test.ts:378`, `:401` |
| Entry screens of a created ingredient | Fields and order, answers kept by id, registration dropped | yes | `created.ts`, `wizard.ts` `submit`/`inputOf`, `lists.ts` `pruneNewIngredients`; `created.test.ts`, `wizard.test.ts` |
| Recipe save | Existing ingredients, one and two new, id that exists, import refuses, wrong place | yes | action; `save.test.ts:138-228`, e2e test 10 |
| The recipe draft is validated again | Tampered lists, tampered new ingredients, not a draft | yes | `parseRecipeDraft`; `submit.test.ts` |
| Limits on the draft | Wizard, server | yes | `limits.ts`, `readAnswer`, `setEntryValue`, `entriesIn`, `parseFields`; `limits.test.ts`, `wizard.test.ts`, `submit.test.ts` |
| Photo hint | The hint, look and phone (manual) | yes | `photoFolderOf` in `save.ts`; `screens.test.ts:427`; manual step in docs |

I also ran `parseRecipeDraft` directly with hostile input. A `__proto__` key, a new ingredient whose id doesn't match its name, 101 entries and a text over 5000 characters were each refused. A `__proto__` entry in `ingredient_drafts` was ignored. None threw.

### Quality
- The code follows `design.md`. `parseFields` is shared by the ingredient and recipe parsers, and the photo-folder formula lives in one place (`photoFolderOf`).
- No new runtime dependency. The old note `recipeNotFinishedNote` and the label `pendingIngredientsLabel` are removed, and nothing else references them.
- No dead code and no changes outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. `docs/content.md` (Site wizard bullet) has a broken sentence. The text reads "…by id).⏎ the summary posts the draft…", with a full stop and then a lowercase "the". The README line that mentions the photo hint is also very long, though Prettier accepts it.
2. `docs/manual-steps.md` now has two "Look and phone" bullets: the old generic one and the new one for the new screens. They could be merged.
3. Inconsistent handling of the database in `flow.ts`. `entryOf` and `fieldsAsked` use `pendingOf(draft)`, without the database's ingredients. `submit`, `inputOf` and the hub use `pendingOf(draft, choices)`. They differ only if someone else creates the same ingredient in the database while a draft is open. In that case an entry's position could be read two ways. This is a rare race, and the answers stay keyed by id, so nothing is lost.

Temporary files: none left
