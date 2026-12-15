## Iteration 1 — 2026-12-15 — FAIL

### Alignment
The artifacts agree with each other. The delta specs match the main specs: `dev-environment` MODIFIED keeps the full text of both requirements, and `content-import` and `app-runtime` only add requirements. No ADR is involved. `README.md` matches the specs (`npm run site [browser]`, `npm run dev` with the data step, the "Site command" manual step).

### Checks run
| Command | Result |
|---|---|
| `openspec validate site-command --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 39 files, 392 tests pass |
| `npm run test:e2e -- e2e/site-command.spec.ts` | 13/13 pass |
| By hand, no `open` on `PATH` | warns and prints the address; the server keeps running |
| By hand, `HOST=999.1.1.1` | prints "server stopped before answering" and exits 1 |
| By hand, SIGINT with a fake `open` | exits 0 |
| `git status` after all runs | clean |

### Completeness
Tasks: 9/9 (task 9's manual browser run can't be checked here). Requirements: 3/3 added (Site command; Data update before start and dev; the README requirement). The "Nothing written outside the repository" requirement was modified and its text is present, but see finding 1.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Site command | Default browser | yes | `scripts/site.ts:61-62`, `e2e/site-command.spec.ts:155` |
| Site command | Named browser | yes | `e2e/site-command.spec.ts:166` |
| Site command | Unknown browser | yes | `site-command.ts:15`, `e2e/site-command.spec.ts:176` |
| Site command | Browser not installed | yes | `site.ts:65-68`, `e2e/site-command.spec.ts:187` |
| Site command | Opened only once the server answers | yes | `site.ts:44-55`, `e2e/site-command.spec.ts:202` (fake `open` records 200) |
| Site command | Address from HOST | yes | `site-command.ts:22`, `e2e/site-command.spec.ts:212` |
| Site command | Port already in use | yes | `site.ts:14-20`, `e2e/site-command.spec.ts:222` |
| Site command | Stopping | yes | `site.ts:36-37`, `e2e/site-command.spec.ts:237` |
| Site command | Whole chain | manual | README "Site command"; the human runs it |
| Data update | Valid content | yes | `e2e/site-command.spec.ts:35` |
| Data update | Invalid content | yes | `e2e/site-command.spec.ts:42` |
| Data update | Failing migration | yes | `e2e/site-command.spec.ts:52` |
| Data update | Dev server on an out-of-date database | yes | `e2e/site-command.spec.ts:79` (`/schedario` is 200 and the import ran) |
| Data update | Invalid content at dev start | yes | `e2e/site-command.spec.ts:90` |
| Nothing written outside the repository | Browsers only from the site command | holds, no test | `grep` finds one launch only, `scripts/site.ts:61`, and no browser install |
| README documents the project | Run commands documented | yes | README "Setup and run" and "Manual steps"; no automated check |
| Unmodified requirements | — | yes | all unit tests and the existing e2e helper callers pass |

### Quality
- The code is short and follows `design.md`. The pure functions are in `site-command.ts` with unit tests. There are no new dependencies and no dead code, and the scope is respected.
- `e2e/support.ts` changes only add a defaulted `args` parameter.
- The `data:update` chain is defined once and reused by `start`, `dev` and `site`.

### Blocking findings
1. [behaviour] `openspec/changes/site-command/specs/dev-environment/spec.md`, scenario "Browsers only from the site command" — no automated test covers it. No task in `tasks.md` plans one, and nothing in `src/` or `e2e/` reads `package.json` or `scripts/` for browser launches or downloads. Expected: every scenario is covered by an automated test (`evaluator-verify` step 5). The behaviour does hold today, as the `grep` above shows. To reproduce, run `grep -rn "Browsers only" src e2e`, which has no match. Fix: add a small unit test, for example in `src/project.test.ts`. It would assert that `package.json` scripts contain no `playwright install` or browser download, and that `scripts/` launches a browser only through `open` in `scripts/site.ts`.

### Non-blocking notes
- `README.md` "Setup and run": the `npm run dev` paragraph now also holds the `db:generate` sentence on one very long line. It would read better as two paragraphs.
- `scripts/site.ts:26-31`: a SIGINT before the server answers prints "the server stopped before answering" and exits 1. It would be clearer to say it was interrupted. The spec doesn't cover this.
- The "Whole chain" scenario and task 9's real-browser run are manual steps for the human, as stated in the prompt. I did not run them.

## Iteration 2 — 2026-12-15 — PASS

### Alignment
- The proposal, design, tasks and the three delta specs agree with each other.
- The changes to `dev-environment` ("Nothing written outside the repository", "README documents the project") fit the existing requirements. No delta duplicates or contradicts a main spec.
- No ADR is affected. The design adds no runtime dependency, and none was added.

### Checks run
| Command | Result |
|---|---|
| `openspec validate site-command --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 39 files, 393 tests pass |
| `npm run test:e2e -- e2e/site-command.spec.ts` | 13/13 pass |
| `git status --short` | clean |

### Completeness
Tasks: 10/10 ticked. Requirements: 3/3 implemented (app-runtime "Site command", content-import "Data update before start and dev", and the two modified dev-environment requirements).

The manual part of task 3.2 (running `npm run site` once by hand in a real browser) is the human's step, so I could not verify it.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Site command | Default browser | yes | `scripts/site.ts:61-62`; `e2e/site-command.spec.ts:155` |
| Site command | Named browser | yes | `site-command.ts:11-12`; spec `:166` |
| Site command | Unknown browser | yes | `site.ts:5-6`, `site-command.ts:13-15`; spec `:176`; unit test |
| Site command | Browser not installed | yes | `site.ts:64-67`; spec `:187` |
| Site command | Opened only once the server answers | yes | `site.ts:49-58`; spec `:202` (the fake `open` records status 200) |
| Site command | Address from HOST | yes | `siteUrl`; spec `:212`; unit test |
| Site command | Port already in use | yes | `site.ts:13-21`; spec `:222` |
| Site command | Stopping | yes | `site.ts:36-40`; spec `:237` |
| Site command | Whole chain | manual | README "Manual steps" > "Site command" |
| Data update | Valid content | yes | `package.json` `data:update`; spec `:35` |
| Data update | Invalid content | yes | spec `:42` |
| Data update | Failing migration | yes | spec `:52` |
| Data update | Dev server on an out-of-date database | yes | spec `:79` (`/schedario` answers 200) |
| Data update | Invalid content at dev start | yes | spec `:90` |
| dev-environment | Browsers only from the site command | yes | `src/project.test.ts:62-71` |
| dev-environment | Run commands documented | yes | README "Setup and run", "Content" and "Manual steps" |

### Quality
- The code follows `design.md`: `data:update` is shared by `start`, `dev` and `site`; the pure functions are unit-tested; `open` is found through `PATH` with no platform check, and no test launches a real browser.
- `start` in `e2e/support.ts` is generalised with a default argument, so its existing callers still work.
- The README is updated in the same change and says the same things as the specs.
- I found no dead code, no duplicated logic and no change outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/server/site-command.ts:22` — `siteUrl({ HOST: '::1' })` returns `http://::1:3000`, which is not a valid URL. The spec only says `http://<HOST>:<PORT>`, and `scripts/site.ts:50` does bracket IPv6 for its own probe. This only matters if someone sets an IPv6 literal as `HOST`.
2. The spec lists two failure paths, "server exits before answering" and "no answer within 30 s". They are implemented (`site.ts:28-31`, `:53-57`) but have no e2e test. No scenario requires one, so this is not blocking.
3. The "Whole chain" scenario and the manual run in task 3.2 (real browser) remain for the human, as the prompt says.
