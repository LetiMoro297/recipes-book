## Iteration 1 — 2026-12-22 — FAIL

One blocking finding, on titles that don't start with a letter. Everything else passes.

### Alignment
- The delta specs add new requirements only; none duplicates or contradicts a main spec or an ADR.
- The artifacts disagree on what gets capitalised (finding 1). `content-add-core` says "first **character**". `content-add-terminal`, `site-add-wizard`, the proposal and `docs/content.md` say "first **letter**".

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-title-case --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 784/784 passed (70 files) |
| `npm run test:e2e -- add-wizard` | 11/11 passed |
| `npm run content:import` | 3 recipes, 16 ingredients |
| `git status --short` (after the checks) | clean |

### Completeness
Tasks: 6/6. Requirements: 4/4 implemented; finding 1 is an edge case in them.

### Scenarios
Source paths are under `src/lib/`; `terminal.ts` and `terminal.test.ts` are in `server/add-content/`, the other add files in `add-content/`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Recipe title casing | Initial capitalised, no suggestion | yes | `title-case.ts:5-10`, `title-case.test.ts:5-11` |
| Recipe title casing | Words with a capital or all caps | yes | `title-case.ts:5-10`, `title-case.test.ts:13-20` |
| Title casing confirmation | Suggestion accepted | yes | `terminal.ts:118-121`, `terminal.test.ts` "answers s…", "words the confirmation…" |
| Title casing confirmation | Proper name kept | yes | same, "answers n…" |
| Title casing confirmation | Nothing to confirm | yes | `terminal.ts:120`, "asks nothing…" |
| Title casing confirmation | Title asked again | yes | "confirms a title asked again after an error" |
| Title initial on the title screen | Initial capitalised | yes | `wizard.ts:116-120`, `wizard.test.ts` "capitalises the title…" |
| Title initial on the title screen | Ingredient name unchanged | yes | `wizard.ts:117-118`, "keeps an ingredient name as typed" |
| Lower case suggestion | Suggestion shown (manual) | by reading the code | `FieldScreen.svelte:89-105, 198-206`, `docs/manual-steps.md:52` |
| Lower case suggestion | Proper name kept (manual) | by reading the code | `FieldScreen.svelte:105, 204`, `docs/manual-steps.md:53` |
| Lower case suggestion | Input changed (manual) | by reading the code | `FieldScreen.svelte:191-194`, `docs/manual-steps.md:54` |
| Lower case suggestion | No suggestion (manual) | by reading the code | `FieldScreen.svelte:96-104`, `docs/manual-steps.md:55` |

I did not click through the four manual scenarios in a browser. The step pages are keyed by `screen.id`, so the two buttons cannot carry over to another screen.

### Quality
The code follows `design.md`: one pure, browser-safe rule used by both front ends, no new draft state and no new dependencies. Texts are in `labels.ts`, and I found no out-of-scope changes.

### Blocking findings
1. **[spec] [behaviour]** `src/lib/add-content/title-case.ts:6-9`: the rule treats the first *character* as the initial, so a title starting with a quote, apostrophe or bracket is handled wrongly.

   | Typed | Kept | Suggested |
   |---|---|---|
   | `"Quattro" formaggi` | unchanged | `"quattro" formaggi` |
   | `'Nduja e patate` | unchanged | `'nduja e patate` |
   | `(Finta) carbonara` | unchanged | `(finta) carbonara` |
   | `"quattro" formaggi` | `"quattro" formaggi` (not capitalised) | none |

   - **What is wrong:** correctly written titles get a suggestion that removes their only capital. A lower case one is never capitalised.
   - **What is expected:** the first letter is capitalised and kept in the suggestion. This is what the terminal and wizard requirements, `proposal.md` ("only the first letter upper case", suggest only for *other* capitals) and `docs/content.md:43-44` say. The core delta spec says "first character", so the Planner needs to align it, and add a scenario for this case. `"Quattro" formaggi` is already a title in the main `content-add-core` scenario "Awkward texts".
   - **Reproduce:** `node --input-type=module -e "import {titleCase} from './src/lib/add-content/title-case.ts'; console.log(titleCase('\"Quattro\" formaggi'), titleCase('\"quattro\" formaggi'))"`

### Non-blocking notes
- Titles starting with a digit behave the same way (`4 Formaggi` suggests `4 formaggi`). That is arguably right, but the aligned spec should say so.
- The choice between the two buttons (`choose`, `FieldScreen.svelte:105`) has no automated test. `design.md` accepts this and covers it with manual steps.

Temporary files: none left
## Iteration 2 — 2026-12-22 — PASS

### Alignment
The proposal, delta specs, design and tasks agree with each other. The delta specs only add requirements, and none contradicts or duplicates a main-spec requirement. I found no conflict with the ADRs.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-title-case --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 70 files, 790 tests passed |
| `npm run test:e2e -- add-wizard` | 11/11 passed |
| `npm run db:migrate`, `npm run content:import` | 3 recipes, 16 ingredients imported |
| `git status --short` after the checks | clean |

### Completeness
Tasks: 7/7. Requirements: 4/4.

### Scenarios
Paths are under `src/lib/`. "Manual" scenarios are marked so in the spec. I checked them by reading the code and `docs/manual-steps.md:52-55`; I did not click through them in a browser.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Recipe title casing | Initial capitalised, no suggestion | yes | `add-content/title-case.ts:5-11`, `title-case.test.ts` |
| Recipe title casing | Title not starting with a letter | yes | same |
| Recipe title casing | Words with a capital or all caps | yes | same |
| Title casing confirmation | Suggestion accepted | yes | `server/add-content/terminal.ts` (`askField`), `terminal.test.ts` |
| Title casing confirmation | Proper name kept | yes | same |
| Title casing confirmation | Nothing to confirm | yes | same |
| Title casing confirmation | Title asked again | yes | same |
| Title initial on the title screen | Initial capitalised | yes | `add-content/wizard.ts` (`submit`), `wizard.test.ts` |
| Title initial on the title screen | Ingredient name unchanged | yes | same |
| Lower case suggestion | Suggestion shown (manual) | yes, by reading | `add-content/FieldScreen.svelte:89-105, 198-206` |
| Lower case suggestion | Proper name kept (manual) | yes, by reading | `FieldScreen.svelte:105, 204` |
| Lower case suggestion | Input changed (manual) | yes, by reading | `FieldScreen.svelte:191-194` |
| Lower case suggestion | No suggestion (manual) | yes, by reading | `FieldScreen.svelte:94-103` |

### Quality
- The code follows `design.md`: one pure module used by both front ends, no new draft state, and the texts are in `labels.ts`.
- There are no new dependencies, dead code or changes outside the scope.
- The content file and `docs/content.md` are updated. `index_title: cioccolato` is still a part of the title.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/add-content/title-case.ts:7`: a few unusual titles give odd results. None is likely in an Italian recipe book, and no scenario covers them.
   - `1ª Torta` keeps `1ª Torta` and suggests `1ª torta`, while `1ª torta` is left as typed. This is because `ª` counts as the first letter.
   - A title starting with `ß` or `ﬁ` becomes `SS…` or `FI…`.
   - `İnsalata` gets a suggestion that looks identical to the kept title.
2. The click behaviour of the two buttons has no automated test, as `design.md` accepts. The manual steps still need a run in a browser.

Temporary files: none left
## Iteration 3 — 2026-12-22 — PASS

### Alignment
The proposal, design, tasks and three delta specs agree. All four requirements are additions, and none contradicts or duplicates a main-spec requirement or an accepted ADR. `openspec status` shows every artifact done.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-title-case --strict` | valid |
| `npm run lint` | pass (no output) |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 72 files, 830 tests passed |
| `npm run test:e2e -- add-wizard` | 14 passed |
| `npm run content:import` | 3 recipes, 16 ingredients imported |
| `git status --short` after the runs | clean |

### Completeness
Tasks: 7/7. Requirements: 4/4.

### Scenarios
All code paths below are under `src/lib/`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Recipe title casing | Initial capitalised, no suggestion | yes | `add-content/title-case.ts:7-10`; `title-case.test.ts`, "capitalises the initial of…" |
| | Title not starting with a letter | yes | `title-case.ts:7`; `title-case.test.ts`, "capitalises the first letter of…" |
| | Words with a capital or all caps | yes | `title-case.ts:9-10`; `title-case.test.ts`, "suggests the lower case title…" |
| Title casing confirmation | Suggestion accepted | yes | `server/add-content/terminal.ts:118-121`; `terminal.test.ts`, "answers s…" and "words the confirmation…" |
| | Proper name kept | yes | same code; "answers n…" |
| | Nothing to confirm | yes | `terminal.ts:120`; "asks nothing when there is no suggestion" |
| | Title asked again | yes | `askField` is also the path for asking again; "confirms a title asked again after an error" |
| Title initial on the title screen | Initial capitalised | yes | `add-content/wizard.ts:116-119`; `wizard.test.ts`, "capitalises the title, forwards and backwards" |
| | Ingredient name unchanged | yes | `wizard.ts:117`; "keeps an ingredient name as typed" |
| Lower case suggestion on the title screen | Suggestion shown (manual) | yes, by code reading | `add-content/FieldScreen.svelte:89-105,198-205`; `docs/manual-steps.md` "Title suggestion" |
| | Proper name kept (manual) | yes, by code reading | `FieldScreen.svelte:105,204`; "Title proper name" |
| | Input changed (manual) | yes, by code reading | `FieldScreen.svelte:191-194`; "Title changed" |
| | No suggestion (manual) | yes, by code reading | `FieldScreen.svelte:96-103`; "Title with no suggestion" |

`screens.test.ts` also checks that no title choice is offered before "Avanti".

### Quality
- The code follows `design.md`: one pure, browser-safe rule used by both front ends, no new draft state, and texts in `labels.ts`.
- There is no casing in parsing, the check or the import, no new dependency and no change outside the scope.
- `docs/content.md`, `docs/manual-steps.md` and the content file are updated.

### Blocking findings
None.

### Non-blocking notes
1. I did not run the four manual scenarios in a browser. They were judged from the code only.
2. `src/lib/add-content/title-case.ts:7-10`: some rare characters give odd results. I reproduced these by calling `titleCase`:
   - `İnsalata` gets a suggestion that looks identical to the kept title, because the two differ only in Unicode composition.
   - A pasted ligature `ﬂan…` becomes `FLan…`, and `ßpezie` becomes `SSpezie`.
   - `1ª torta` stays as typed, because `ª` counts as the first letter and has no upper case.

   None of these is likely in an Italian recipe title, and no scenario covers them.

Temporary files: none left
