## Iteration 1 — 2026-12-22 — PASS

### Alignment
The proposal, the two delta specs, `design.md` and `tasks.md` agree with each other and with the main specs. The "Flow of screens", "One question per screen", "Progress", "Summary screen", "Screen types extend the flow" and "A stored draft is not trusted" requirements are all under MODIFIED. The entry-address and list requirements are ADDED, so nothing is duplicated. `design.md` and the code match on everything I checked: the seams, the draft shape, the address format, and `resolveIngredient`, `registerIngredient` and `pruneNewIngredients`. There are no new runtime dependencies, no `node:fs` under `src/routes/aggiungi/` or `src/lib/add-content/`, and the core, `save` and the terminal flow are untouched. I found no ADR conflict.

### Checks run
| Command | Result |
|---|---|
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass, 0 errors, 0 warnings |
| `npm run test:unit` | pass, 67 files, 727 tests |
| `npx openspec validate add-site-wizard-lists --strict` | valid |
| `npm run test:e2e -- e2e/add-wizard.spec.ts` | pass, 9/9 |

### Completeness
Tasks: 14/14. Requirements: 14/14 (10 added, 6 modified in `site-add-wizard`, plus 1 added in `site-urls`).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Groups question | question, no answer blocks next, saved as boolean, stopping groups, starting groups | yes | `GroupsScreen.svelte`, `submitGroups` (`wizard.ts`), `setGrouped` (`lists.ts`); `screens.test.ts`, `wizard.test.ts`, `lists.test.ts` |
| List screen | lines, empty, grouped steps, ends and confirmation, incomplete, next refused | yes | `ListScreen.svelte`, `listProblem`; `screens.test.ts` has the exact add-link paths (`ingredients/5/ingredient`, `steps/3/group`) |
| Entry screens | line field by field, entry screen, back keeps a valid answer, abandoning a new entry, wrong answer | yes | `FieldScreen.svelte`, `submit`, `entryStep`; `wizard.test.ts`, `flow.test.ts`, `screens.test.ts` |
| Unit only with a quantity | unit skipped, quantity cleared | yes | `entryFieldsOf`, `setEntryValue`; `lists.test.ts` |
| Groups on every entry or none | fields of an entry, missing group | yes | `entryFieldsOf`, `entryProblem`; `lists.test.ts` |
| Add, edit, remove and reorder entries | add and edit, remove and move | yes | `setEntryValue`, `removeEntry`, `moveEntry`; `lists.test.ts` |
| Ingredient of a line | existing, new, used twice, no id, renamed, the input, suggestions over HTTP | yes | `resolveIngredient`, `registerIngredient`, `pruneNewIngredients`, `pendingOf`; unit tests plus `e2e/add-wizard.spec.ts` datalist test |
| Entry addresses | statuses, reach | yes | `+page.server.ts` of the entry route, `redirectTarget`, `entryReachable`; e2e "answers the entry addresses"; `wizard-state.test.ts`, `flow.test.ts` |
| Lists in the summary | lists, nothing written, linked errors | yes | `SummaryScreen.svelte`, `summaryRows`; `screens.test.ts` |
| Flow, screen types, one question, progress | all scenarios | yes | `flow.ts`, `screens.ts`, `progress`; `flow.test.ts`, `screens.test.ts`; the e2e count of 15 questions |
| Stored draft is not trusted | damaged slot, damaged lists, round trip | yes | `sanitizeDraft`; `draft-store.test.ts` |
| Summary screen | rows, groups answers, no save | yes | `summaryRows`; `wizard.test.ts`, and e2e "has no save form in the recipe summary" |
| `site-urls` | path built, number matcher | yes | `addEntryPath`, the `entryNumber` matcher; `urls.test.ts` |
| Manual scenarios (look and phone, clicking through, group suggestions, remove/move/edit, typed address) | n/a | n/a | These are recorded in `docs/manual-steps.md` as the spec says. The browser-only behaviour was not run. |

### Quality
- **Code and design:** the code follows `design.md` and the existing shell seams. `lists.ts` is pure and never mutates its input; I checked with probes. `entryProblem` is the one definition of "entry complete", used by `isDone`, the list screen and the entry guard.
- **Hostile input:** I probed `sanitizeDraft` with a `__proto__` key in `new_ingredients`, whitespace groups and tiny quantities. It stayed safe: no prototype pollution, and a whitespace-only group is treated as missing by `entryProblem`.
- **Ingredient resolution:** it works as specified. `Pomodoro` used twice registers once, and renaming a line to `aglio` keeps the registration only while another line still uses it.
- **Docs:** `README.md`, `docs/content.md` and `docs/manual-steps.md` are updated.
- **Scope:** no changes outside it. There is no dead code and no duplicated functionality that I found.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/add-content/lists.ts:126` — `removeEntry` has no range guard, unlike `setEntryValue` and `moveEntry`. `removeEntry(d, 'steps', 0)` removes the last entry, and `-3` removes the first. The list screen only calls it with valid numbers, so this is not reachable from the UI. It would still be more robust to return the draft unchanged outside `1..length`, as the other two functions do.
2. `sanitizeDraft` puts no cap on the number of entries or the length of their texts. The spec does not ask for one. `finish`'s server validation is the right place to add one if wanted.
3. Browser-only behaviour (datalist suggestions, the confirmation interaction, 360 and 1280 px layout, restoring the draft from `localStorage`) is covered only by server-render tests and manual steps. There are no browser tests in the project, so this is as designed.

Temporary files: none left
