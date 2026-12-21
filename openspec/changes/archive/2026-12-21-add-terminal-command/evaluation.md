## Iteration 1 — 2026-12-21 — FAIL

### Alignment
The proposal, delta spec, design and tasks agree with each other. The main specs and ADRs show no contradiction. The delta spec adds one new capability, `content-add-terminal`, and modifies none. `package.json` gets one `content:add` entry and no new dependency.

### Checks run
| Command | Result |
|---|---|
| `openspec validate add-terminal-command --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass (0 errors, 0 warnings) |
| `npm run test:unit` | 56 files, 630 tests pass |
| e2e | not run: the design has no e2e scenario, and `git diff` shows no change under `e2e/` or to the server |
| Probe: `runAddContent` with a scripted `Io` on a temporary project, `index_title` not part of the title | works: the import message is printed, `index_title` is asked again, the corrected value is saved. My temporary project is removed, and `git status` is clean. |

### Completeness
Tasks: 9/9. Requirements: 9/9 implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Command and entry | Command exists | yes, no test | `package.json` (diff); no automated test |
| | Broken content | yes | `terminal.ts:313-317`; test `terminal.test.ts:239` (checks `s.err` and no prompts) |
| | End of input | yes | `terminal.ts:47-50,330-333`; tests `terminal.test.ts:253` and `terminal-io.test.ts:6` |
| Choose what to add | Wrong choice | yes | `terminal.ts:121-136`; test `terminal.test.ts:352` |
| Questions from the core | Ingredient asked in order | yes | test `terminal.test.ts:364` |
| | Wrong answers | yes | test `terminal.test.ts:272` |
| | Required and optional | yes | test `terminal.test.ts:289` |
| Choosing among the existing options | Several ways to choose | yes | tests `terminal.test.ts:301` (`it.each`) and `:313` |
| | Unknown option | yes | test `terminal.test.ts:321` |
| Recipe lists and groups | Grouped steps | yes | test `terminal.test.ts:400` |
| | Quantity skipped | yes | test `terminal.test.ts:430` |
| | At least one | yes | test `terminal.test.ts:437` |
| New ingredients after the recipe | One new ingredient | yes | test `terminal.test.ts:92` |
| | Refused as new | yes | test `terminal.test.ts:451` |
| Errors before writing | Error asked again | yes, no test | `terminal.ts:282-305`; confirmed by my probe only |
| | Existing id | yes | test `terminal.test.ts:124` |
| | Unfixable | code yes, no test | `terminal.ts:290-292,299`; no test |
| Summary and confirmation | Declined | partly | test `terminal.test.ts:184` checks the content folder but not the database |
| | Nothing before the confirmation | yes | test `terminal.test.ts:193` |
| Save and final message | Recipe with a new ingredient saved | yes | test `terminal.test.ts:199` |
| | Save fails | yes | test `terminal.test.ts:211` |
| One write seam | No file-system import | yes | test `terminal.test.ts:263` |

### Quality
The code follows `design.md`, and `terminal.ts` and `terminal-io.ts` import no `node:fs`. I found no dead code. The entry script is thin, and the docs match the behaviour (README, `docs/content.md`, `docs/manual-steps.md`).

### Blocking findings
1. [behaviour] `src/lib/server/add-content/terminal.test.ts:88-151`: no test covers the scenario "Errors before writing / Error asked again". The spec says that when the recipe's `index_title` is not a part of the title, the import message is printed, the `index_title` question is asked again, and the corrected value passes. The `index_title` question appears only in a field-prompt test (`:284`), and no test makes `checkAndFix` re-ask a field for a non-id error. The re-ask path for the import's own errors (`terminal.ts:295-303`, `reask`) is therefore untested. To reproduce, run `grep -n "index_title" src/lib/server/add-content/terminal.test.ts`. It matches only line 284, so no test asserts the re-ask.
2. [behaviour] `src/lib/server/add-content/terminal.test.ts`: no test covers "Errors before writing / Unfixable". The spec says an error with no catalogue field, or any `contentErrors`, prints it, says nothing was written and gives code 1. `terminal.ts:290-292` and `:299` handle it, but `grep -n "contentErrors\|Aborted(" terminal.test.ts` shows no test that drives `completeAddition` or `runAddContent` into that branch.

### Non-blocking notes
- The scenario "Command exists" (`package.json` has `content:add` and no new dependency) has no automated test. I checked it in the diff. A one-line test would close it.
- The scenario "Declined" says the database is unchanged. `terminal.test.ts:184-191` checks only the content folder, not the database rows.
- `scripts/add-content.ts` is untested. This is accepted by the design ("the entry has nothing to test").
- `.cache/test/` and `$TMPDIR` hold many leftover folders. These are not mine or this change's: the tests clean their own, and I removed the one I created.

Temporary files: none left

## Iteration 2 — 2026-12-21 — PASS

### Alignment
The proposal, the delta spec `content-add-terminal`, `design.md` and `tasks.md` agree with each other and with the code.
- No main spec is modified. The ADRs are not contradicted.
- There is no new runtime dependency (`node:readline` only), and `package.json` gains only `content:add`.
- `openspec validate add-terminal-command --strict` reports the change valid.

### Checks run
| Command | Result |
|---|---|
| `openspec validate add-terminal-command --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 56 files, 634 tests pass |
| Manual run of `node scripts/add-content.ts` on a copy of `content/` in `$TMPDIR`, with piped answers | An ingredient was added: summary printed, file written, photo folder and "not committed" printed. Ctrl+D at a question printed "Interrotto: nessun file è stato scritto." |
| `git status` after all runs | clean |

No e2e run: the design says no scenario needs the server, and `AGENTS.md` asks for only the e2e files that cover the change's scenarios.

### Completeness
Tasks: 9/9. Requirements: 9/9. The ticked tasks match what is in the diff.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Command and entry | Command exists | Yes | `package.json`; test "runs the command with content:add"; no dependency added |
| Command and entry | Broken content | Yes | `terminal.ts:313-317`; test "prints the import errors and asks nothing…" (stderr, no prompt, code 1) |
| Command and entry | End of input | Yes | `terminal.ts:330-333`; test "…when the input ends during a question"; manual run |
| Choose what to add | Wrong choice | Yes | test "refuses an answer other than 1 or 2…" |
| Questions from the core | Ingredient asked in order | Yes | test "asks the ingredient questions in the core order, with their hints" |
| Questions from the core | Wrong answers | Yes | test "asks a wrong answer again with the core message" |
| Questions from the core | Required and optional | Yes | test "asks a required field again on an empty answer, and skips an optional one" |
| Choosing among the existing options | Several ways to choose | Yes | `it.each` over `1`, `Primo`, `prim`; test for `tools` `2, 1` |
| Choosing among the existing options | Unknown option | Yes | test "refuses an unknown option with the core message" |
| Recipe lists and groups | Grouped steps | Yes | test "asks the groups first, and a group of a grouped list cannot be skipped" |
| Recipe lists and groups | Quantity skipped | Yes | `terminal.ts:197`; test "does not ask the unit of a line without a quantity" |
| Recipe lists and groups | At least one | Yes | test "refuses an empty first line, then takes exactly one line" |
| New ingredients after the recipe | One new ingredient | Yes | test "asks the new ingredient after the whole recipe, which comes first in the files" |
| New ingredients after the recipe | Refused as new | Yes | test "asks the line again when the new ingredient is refused" |
| Errors before writing | Error asked again | Yes | test "asks the index title again…", which saves the corrected value |
| Errors before writing | Existing id | Yes | test "prints an id already used and asks the title again" |
| Errors before writing | Unfixable | Yes | `terminal.ts:299`; test "ends with nothing written when an error names no field…" |
| Summary and confirmation | Declined | Yes | test "prints the files, ingredients first, and writes nothing on a no" (rows and files unchanged) |
| Summary and confirmation | Nothing before the confirmation | Yes | test "stops at the confirmation when the input ends, with nothing written" |
| Save and final message | Recipe with a new ingredient saved | Yes | test "saves the text of the summary, names the photo folders, and imports the rows" |
| Save and final message | Save fails | Yes | test "fails when a file with an id appears after the summary…" (code 1, hand-made file kept) |
| One write seam | No file-system import | Yes | test "imports no file-system module in the terminal sources"; `terminal.ts` and `terminal-io.ts` import no `node:fs` |

### Quality
- The code follows `design.md`: the `Io` seam, the `Aborted` flow and the fix loop that asks each `(target, field)` once.
- `scripts/add-content.ts` is a thin entry and closes the `Io` in a `finally`.
- Every rule that decides what is valid stays in the core (`parseAnswer`, `checkAnswer`, `checkAddition`).
- I found no dead code, no duplication and nothing outside the scope.
- The docs match the behaviour: `README.md`, `docs/content.md` and `docs/manual-steps.md`.

### Blocking findings
None.

### Non-blocking notes
- In `terminal.ts`, `askLineIngredient` duplicates the empty-answer message of `askField`. It also accepts a single partial label match without echoing which ingredient it chose. This is acceptable under the spec and has no effect on behaviour.
- The unit tests of `terminal-io.ts` are in `terminal-io.test.ts` and pass; I did not read that file.

Temporary files: none left
