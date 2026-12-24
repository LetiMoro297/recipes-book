## Iteration 1 — 2026-12-24 — FAIL

The move itself is correct and every check passes. The one blocking finding is that a new scenario has neither a test nor a manual step.

### Alignment
- Proposal, design, tasks and delta spec agree with each other.
- The delta modifies the two requirements that name the e2e folder or its files. After archiving, no main spec should still point to `e2e/`; today only `openspec/specs/project-checks/spec.md:82,86` do, and the delta replaces both.
- No conflict found with the ADR titles; I did not open the ADR texts, since the change only moves test files.
- The new scenario "Tests found in their folder" conflicts with the main requirement "Spec scenarios covered by tests" (finding 1).

### Checks run
| Command | Result |
| --- | --- |
| `openspec validate move-e2e-tests --strict` | valid |
| `npm run lint` | exit 0 |
| `npm run format:check` | exit 0 |
| `npm run check` | exit 0: 1346 files, 0 errors, 0 warnings |
| `npm run test:unit` | 859/859 passed (85 files) |
| `npx playwright test --list` | 110 tests in 15 files |
| `npm run test:e2e -- tests/e2e/<file>`, each of the 15 spec files | all exit 0, 110 tests passed |
| `CI=1 env -u NODE_DISABLE_COMPILE_CACHE npm run test:e2e -- tests/e2e/server.spec.ts` | 9/9 passed |
| `npx tsc -p tsconfig.json --listFilesOnly` | 17 files of `tests/e2e/` included |
| `git status --short` after the runs | clean |

The server runs reported the expected `deny network-outbound` sandbox warning.

### Completeness
Tasks: 8/8. Requirements: 2/2 implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
| --- | --- | --- | --- |
| End-to-end test setup | E2E without browsers | yes | `playwright.config.ts:21-33`; all files pass; `data/d1` absent before and after the runs; `src/ci.test.ts:75` (no `projects`) |
| End-to-end test setup | Tests found in their folder | yes, but **not covered** | `playwright.config.ts:21`; 110 tests in 15 files; no `e2e/` at the root; the moves are pure renames apart from import paths. No test or manual step (finding 1) |
| End-to-end test setup | Tests type-checked | yes | `tsconfig.json:6`; `--listFilesOnly`; covered by the project check `npm run check`. I injected no type error, as I modify nothing |
| Server tests independent of the shell | Coloured output | yes | `tests/e2e/server.spec.ts`, passes with `CI=1` |
| Server tests independent of the shell | Compile cache enabled | yes | `tests/e2e/server.spec.ts:155`, passes with the variable unset |

### Quality
- The code follows `design.md`: only the imports that leave the folder changed, `tsconfig.json` includes `tests/e2e` rather than `tests`, and `playwright.config.ts` stays at the root.
- `docs/conventions.md` and `docs/manual-steps.md` are updated.
- I found no out-of-scope changes and no new dependencies.

### Blocking findings
1. [spec] `openspec/changes/move-e2e-tests/specs/project-checks/spec.md:10-12`
   - **What happens:** the scenario "Tests found in their folder" maps to no automated test, project check command or manual step.
   - **What is expected:** `openspec/specs/project-checks/spec.md:25-29` requires one of the three for every scenario of `project-checks`. Also, "the same tests as before the move" is a one-off migration condition. Once archived into the main spec, nobody can verify it.
   - **How to reproduce:** `grep -rnE "testDir|--list|tests/e2e" docs/manual-steps.md src` finds only the unrelated "E2E port" step (`docs/manual-steps.md:171`).
   - **Suggested fix:** reword the scenario as a lasting condition (the e2e tests are the `*.spec.ts` files of `tests/e2e/`, and there is no `e2e/` folder at the root). Then cover it with a small unit test, for example in `src/project.test.ts`, or with a manual step.

### Non-blocking notes
- `design.md` notes that a stale `tsconfig.json` `include` would silently stop type-checking the e2e tests. The test suggested above could also assert that `include` contains `tests/e2e`, which would guard "Tests type-checked" too.
- As `design.md` also notes, whichever of this change and `staging-site` merges second must move any new `e2e/` files to `tests/e2e/`.


## Iteration 2 — 2026-12-24 — FAIL

The move itself is correct and every check I ran passes. The only blocking finding is a false statement in `proposal.md`, fixable with a one-line edit and no code change.

### Alignment
- Design, tasks and delta spec agree with each other on the move.
- The delta spec's two MODIFIED requirements keep the main-spec text, with updated paths and two new scenarios. It duplicates nothing and contradicts no ADR.
- The proposal disagrees with tasks and design about adding a test (finding 1).

### Checks run
| Command | Result |
|---|---|
| `openspec validate move-e2e-tests --strict` | valid |
| `npm run lint` | exit 0 |
| `npm run format:check` | exit 0 |
| `npm run check` | exit 0, 0 errors, 0 warnings |
| `npm run test:unit` | 85 files, 860 tests passed |
| `npm run test:e2e -- tests/e2e/server.spec.ts` (`CI=1`, `NODE_DISABLE_COMPILE_CACHE` unset) | 9 passed. The sandbox logged the outbound denials that `docs/conventions.md` says to expect |
| `npm run test:e2e -- tests/e2e/deploy.spec.ts` | 1 passed |
| `npm run test:e2e -- tests/e2e/home.spec.ts` | 8 passed |
| `npx playwright test --list` | 110 tests in 15 files |
| `npx tsc --listFilesOnly -p tsconfig.json` | 17 files under `tests/e2e/` included |
| `git status --short` | clean |

I did not rerun the other e2e files. I also did not list the tests on the base branch. The diff shows the moved files are unchanged apart from the imports in `support.ts` and `deploy.spec.ts`.

### Completeness
Tasks: 9/9. Requirements: 2/2.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| End-to-end test setup | E2E without browsers | Yes, for the files run | `playwright.config.ts:19-24` has no browser projects. `data/d1` did not exist before or after the runs |
| End-to-end test setup | Tests in their folder | Yes | `playwright.config.ts:21`; `src/project.test.ts:177-181` |
| End-to-end test setup | Tests type-checked | Yes | `tsconfig.json:6`; `src/project.test.ts:182`, plus `npm run check`. I did not inject a type error, as I modify nothing |
| Server tests independent of the shell | Coloured output | Yes | `tests/e2e/server.spec.ts`, 9 passed with `CI=1` |
| Server tests independent of the shell | Compile cache enabled | Yes | Same run, with the variable unset |

The unmodified main-spec requirements show no regression in what I ran.

### Quality
- The code follows `design.md`: only the imports that leave the folder changed, and `playwright.config.ts` stays at the root.
- There are no new dependencies, dead code or out-of-scope changes.
- A search for old `e2e/` paths outside the excluded files finds only the intended `existsSync('e2e')` in `src/project.test.ts:180`.

### Blocking findings
1. [spec] `openspec/changes/move-e2e-tests/proposal.md:9`
   - **What happens:** it says "No test is added, removed or changed in behaviour". `tasks.md` 1.5 and `design.md` ("The lasting conditions are checked in `src/project.test.ts`") require a new unit test, and the diff adds it at `src/project.test.ts:177-183`.
   - **What is expected:** the artifacts agree. For example: "No end-to-end test is added, removed or changed in behaviour; a unit test checks the new layout."
   - **How to reproduce:** compare `proposal.md:9` with `tasks.md` 1.5.

### Non-blocking notes
- `proposal.md:34` ("Impact") does not list `src/project.test.ts`. It can be fixed in the same edit.
- `tasks.md` has a stray blank line between 1.4 and 1.5. Task 1.5 also sits under "Move", although it adds a test.
- `openspec/specs/project-checks/spec.md` still says `e2e/server.spec.ts`. The delta spec updates it when the change is synced.

