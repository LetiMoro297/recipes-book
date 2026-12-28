## Iteration 1 — 2026-12-28 — FAIL

The behaviour works as specified and all checks I ran pass. There is one blocking finding: the test-cleanup scenarios have no automated test.

### Alignment
- Proposal, design, tasks and delta specs agree with each other, and no ADR is contradicted.
- Every main-spec requirement that asks for documentation content, or for the old service worker or `devdir`, is modified or removed by a delta.
- Task 2.2 only asks for a manual check of the temporary folders. The change's own requirement "Spec scenarios covered by tests" asks for automated tests (finding 1).

### Checks run
| Command | Result |
|---|---|
| `openspec validate tests-docs-cleanup --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 87 files, 883 tests passed; `.cache/test/` empty before and after |
| `npm run test:e2e -- tests/e2e/pwa.spec.ts` | 5 passed |
| `npm run test:e2e -- tests/e2e/access.spec.ts` | 12 passed |
| `npm run test:e2e -- tests/e2e/add-wizard.spec.ts` | 13 passed; `.cache/test/` empty afterwards |
| Copy in `$TMPDIR`, every `.md` outside `openspec/` emptied, `test:unit` | 883 passed |
| Same copy, plus one test failing on purpose and an `other-run/` folder | only `other-run/keep` left |

### Completeness
Tasks: 15/15. Requirements: 13/13 added or modified ones implemented; the 18 removals are consistent with the code and tests.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| No test reads Markdown | Documentation edited | yes | experiment above; by review |
| | No read in the tests | yes | search of `src/` and `tests/` for `.md`; by review |
| Test runs delete their folder | Passing run | yes | `temp-dir.ts:6-15`, `vite.config.ts`, `playwright.config.ts`; **no automated test** |
| | Failing run | yes | experiment above; **no automated test** |
| | Parallel run | yes | experiment above; **no automated test** |
| Spec scenarios covered by tests | Coverage | no | finding 1 |
| | Cited step not listed | yes | by review |
| End-to-end test coverage | Initial suite | yes | `pwa.spec.ts`; by review |
| No Dependabot file | No Dependabot file | yes | `src/ci.test.ts:114` |
| Project checks fail the PR | Project checks reported | yes | `src/ci.test.ts`, "Project checks reported" |
| Publish only when checks pass | Same checks as CI | yes | `src/staging.test.ts`, "Same checks as CI" |
| No service worker | No registration | yes | `tests/e2e/pwa.spec.ts:47` |
| Old service worker removed | Script served | yes | `pwa.spec.ts:41`; without a session, `access.spec.ts:72` |
| | Script behaviour | yes | `static/service-worker.js`, `src/old-service-worker.test.ts` |
| | Browser with the old worker (manual) | not run | by hand; the code follows the design |
| Installable on desktop | Installability (manual) | not run | `docs/manual-steps.md`, step 11 |
| Caches and ignored paths | Caches / ignored paths / other worktrees | yes | `.npmrc`, `src/project.test.ts`; rest by hand |
| The site writes no content file | No file written | yes | `add-wizard.spec.ts:153` |
| | Restart | yes | `add-wizard.spec.ts:260` |
| Field catalogue | Three scenarios | yes | `src/lib/add-content/fields.test.ts` |

### Quality
The code is small and follows `design.md`. There is no new dependency, no dead code and nothing outside the scope. The documentation links I listed point to existing files and headings. The `cf d1 time-travel restore` command exists in the installed `cf`, and the lost-phone SQL matches the schema. I did not run either against Cloudflare.

### Blocking findings
1. [behaviour] `src/lib/server/db/temp-dir.ts:15` — No unit or e2e test covers the scenarios "Passing run", "Failing run" and "Parallel run".
   - **What happens:** `grep -rn "teardown\|TEST_RUN_DIR" src tests` finds only the implementation and `tests/e2e/global-teardown.ts`. If `globalSetup` in `vite.config.ts` or `globalTeardown` in `playwright.config.ts` were removed, or `teardown` deleted all of `.cache/test`, no test would be written to catch it.
   - **What is expected:** `specs/project-checks/spec.md` of this change says each scenario that can be automated without reading Markdown is covered by at least one test. These can be.
   - **Possible test:** run `teardown` in a child process with its own `TEST_RUN_DIR`, next to a foreign folder, and check that only its own folder goes. Also check that both configs register it. The test must not call `teardown` in the current run's process, which would delete the folder the other workers are using.

### Non-blocking notes
- `docs/publishing.md`, "Going back": `npx cf` is run without the redirect in `tools-env.ts`, so it may write settings or logs in the human's home folder. The README says nothing is written outside the repository. I did not check where it writes; a sentence in the doc may be worth adding.
- `openspec/specs/dev-environment/spec.md`, Purpose: the edited sentence reads badly. "the Node version and where tools keep their caches, so…" would fix it.
- `docs/roadmap.md:43` still mentions two bullets in the "Aggiungi" section of `docs/manual-steps.md`, which no longer exists. This is for the Orchestrator.
- "Browser with the old worker (manual)" has no step in `docs/manual-steps.md`. It can only be tried with a browser that still has the old worker.

Temporary files: none left
## Iteration 2 — 2026-12-28 — FAIL

One blocking finding: a test still creates its temporary folder outside the run's folder. It leaves nothing behind, and every scenario is satisfied.

### Alignment
- The artifacts agree with each other. I saw no conflict with the ADRs.
- In a throw-away clone, archiving the change applied every delta (+6, ~7, −18, `pr-template` retired), and `openspec validate --all --strict` then passed 36/36.
- `design.md` says test temporary folders come from two helpers only. That is incomplete (see the finding).

### Checks run
| Command | Result |
|---|---|
| `openspec validate tests-docs-cleanup --strict` | pass |
| `npm run lint`, `format:check`, `check` | pass |
| `npm run test:unit` | 885/885; `.cache/test/` empty afterwards |
| `npm run test:e2e -- tests/e2e/pwa.spec.ts` | 5/5 |
| `npm run test:e2e -- tests/e2e/access.spec.ts` | 12/12 |
| Clone: every `*.md` outside `openspec/` replaced, one failing unit test, another run's folder present | only the added test failed; only the other folder remained |
| Clone: failing e2e test, another run's folder present | only the other folder remained |
| `cf d1 time-travel restore --help`, run as `docs/publishing.md` does | the command and `--timestamp` exist; no restore was run |
| `npm run test:browser` | not run (cannot run in the agent sandbox) |

### Completeness
Tasks: 15/15. Requirements added or modified: 12/13 implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| No test reads Markdown | Documentation edited | yes | clone run above |
| | No read in the tests | yes | search of `src/` and `tests/`: no `.md` file is read |
| Test runs delete their folder | Passing run | yes | `temp-dir.ts:6-15`; unit and e2e runs; `temp-dir.test.ts:9` |
| | Failing run | yes | `vite.config.ts:24`, `playwright.config.ts:30`; clone runs; `temp-dir.test.ts:35` |
| | Parallel run | yes | `temp-dir.test.ts:9-32`; clone runs |
| Scenarios covered by tests | Coverage, Cited step not listed | yes | by review |
| E2E coverage | Initial suite | yes | `pwa.spec.ts:41-59`, by review |
| No service worker | No registration | yes | `pwa.spec.ts:47` |
| Old service worker removed | Script served | yes | `access.spec.ts:72-77` (without session), `pwa.spec.ts:41` (content type) |
| | Script behaviour | yes | `static/service-worker.js:2-3`, `old-service-worker.test.ts` |
| | Browser with the old worker | manual | not tried |
| Installable on desktop | Installability check | manual | `manual-steps.md`, step 11 |
| No Dependabot file | No Dependabot file | yes | `ci.test.ts:114` |
| Project checks fail the PR | Checks reported | yes | `ci.test.ts:53` |
| Publish only when checks pass | Same checks as CI | yes | `staging.test.ts:67` |
| Caches and ignored paths | Caches inside the repository | partly checked | `npm config get cache` prints `<repo>/.cache/npm` with no warning; no fresh `npm ci` |
| | Ignored paths, Other worktrees | yes | `git status` clean after the runs; `project.test.ts` |
| The site writes no content file | No file written, Restart | yes | `add-wizard.spec.ts:139`, `:260` (read, not run) |
| Field catalogue | Three scenarios | yes | `fields.test.ts:33`, `:82`, `:92` |

### Quality
The code is small and follows the design. There is no new dependency and nothing outside the scope. `README.md` is within the length limit.

### Blocking findings
1. **[behaviour] `src/githooks.test.ts:25`**
   - **What happens:** the test calls `mkdtempSync(join(tmpdir(), 'githooks-'))`. Under Vitest, `tmpdir()` is `<repo>/.cache/tmp`, because `vite.config.ts:1` sets `TMPDIR`. So the folder is not inside the run's folder.
   - **What is expected:** the new requirement "Test runs delete their temporary folder" says every run SHALL create the temporary folders of its tests inside its own folder under `.cache/test/`.
   - **How to reproduce:** in a clone, a test that writes `tmpdir()` to a file gives `…/.cache/tmp`.
   - **Impact:** none in a completed run, since the test deletes the folder in `finally`.
   - **Fix:** use `tempDir()`. I tried it in a clone and the file's 6 tests passed. Also decide whether the requirement covers the `d1-` folders that `openLocalDb()` creates (`src/lib/server/db/local.ts:13`, removed on close). If it does not, narrow the wording to the folders made by the test helpers.

### Non-blocking notes
- `design.md`, "Going back", still gives `npx cf …`. `docs/publishing.md:82` uses `node --import … tools-env.ts`, which keeps files inside the repository. The document is the better of the two.
- `openspec/specs/pwa-shell/spec.md:48` cites "Install as a PWA" in `docs/manual-steps.md`, and that name is gone. The new "Cited step not listed" rule covers it.
- `.cache/tmp/` holds several `miniflare-*` folders left by earlier builds or runs. They are not the tests' own folders, so the requirement does not cover them.

Temporary files: my clones and probe file are deleted. Tool caches in `$TMPDIR` (`node-compile-cache`, `playwright-transform-cache-501`, `tsx-501`), which my runs may have written to, are left because they may be shared.
## Iteration 3 — 2026-12-28 — PASS

### Alignment
- Proposal, design, delta specs, tasks and main specs agree. I found no ADR conflict.
- A trial `openspec archive` in a throw-away clone applied cleanly (+6, ~7, −18, `pr-template` retired). The resulting main specs pass `openspec validate --specs --strict` (36/36).
- No remaining main requirement asks for `devdir`, a registered service worker or documentation content that a test must read.

### Checks run
| Command | Result |
|---|---|
| `openspec validate tests-docs-cleanup --strict` | valid |
| `npm run lint`, `npm run format:check`, `npm run check` | pass (0 errors, 0 warnings) |
| `npm run test:unit` | 885/885; `.cache/test/` empty before and after |
| `npm run test:e2e -- tests/e2e/pwa.spec.ts` | 5/5; no folder left |
| `npm run test:e2e -- tests/e2e/add-wizard.spec.ts` | 13/13; no folder left |
| Forced failures: `vitest run --testTimeout=1` (331 failed) and one Playwright test with `--timeout=300` | no folder left |
| `vitest run` on a clone with every `*.md` outside `openspec/` blanked | 885/885 |
| `cf d1 time-travel restore --help`, run as `docs/publishing.md` writes it | command and options exist; the restore itself was not run |
| `npm config get cache` | `<repo>/.cache/npm` |
| `git status` | clean |

The browser tests (`test:browser`) were not run: agents do not run them on their own.

### Completeness
Tasks: 16/16. Requirements: 31/31 delta entries (6 added, 7 modified, 18 removed).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| No Dependabot file | No Dependabot file | yes | `src/ci.test.ts:113` |
| Project checks fail the PR | Project checks reported | yes | `src/ci.test.ts:53` |
| Publish only when the checks pass | Same checks as CI | yes | `src/staging.test.ts:67` |
| Field catalogue | Every file field | yes | `src/lib/add-content/fields.test.ts:33` |
| Field catalogue | Questions complete; Fixed options | yes | `fields.test.ts:82`, `:92` |
| The site writes no content file | No file written | yes | `tests/e2e/add-wizard.spec.ts:153` |
| The site writes no content file | Restart | yes | `tests/e2e/add-wizard.spec.ts:260` |
| Caches and ignored paths | Caches inside the repository | yes | `.npmrc`, `src/project.test.ts:13`; checked `npm config get cache` |
| Caches and ignored paths | Ignored paths; Other worktrees | yes | `src/project.test.ts:17`, `:73`; clean `git status` |
| No test reads Markdown | Documentation edited | yes | by hand (blanked clone) |
| No test reads Markdown | No read in the tests | yes | by search of `src/` and `tests/` |
| Test runs delete their folder | Passing run; Failing run | yes | `src/lib/server/db/temp-dir.ts:6-15`, `vite.config.ts:24`, `playwright.config.ts:30`, `temp-dir.test.ts`; runs above |
| Test runs delete their folder | Parallel run | yes | `temp-dir.test.ts:9` |
| Spec scenarios covered by tests | Coverage; Cited step not listed | yes | by review |
| End-to-end test coverage | Initial suite | yes | `tests/e2e/pwa.spec.ts:41`; by review |
| No service worker | No registration | yes | `tests/e2e/pwa.spec.ts:47` |
| Old service worker removed | Script served | yes | `tests/e2e/pwa.spec.ts:41`, `tests/e2e/access.spec.ts:76` |
| Old service worker removed | Script behaviour | yes | `static/service-worker.js:2-3`, `src/old-service-worker.test.ts:5` |
| Old service worker removed | Browser with the old worker (manual) | not tried in a browser | accepted risk in `design.md` |
| Installable on desktop | Installability (manual) | not tried in a browser | `docs/manual-steps.md`, step 11 |

### Quality
The code follows `design.md` and the conventions. I found no dead code, out-of-scope change or new dependency. The documentation matches the design: `README.md` is 55 lines, there are 11 browser checks, `docs/publishing.md` has "Going back", and the links point to the new places.

### Blocking findings
None.

### Non-blocking notes
1. `openspec/specs/pwa-shell/spec.md:48` cites a manual step "Install as a PWA"; the step is now "Install". The new "Cited step not listed" scenario allows this.
2. `docs/roadmap.md:43` still mentions two "Look and phone" bullets under "Aggiungi" in `docs/manual-steps.md`, which no longer exist. The Orchestrator could drop that part.
3. `src/lib/server/db/temp-dir.ts:6,15`: the teardown deletes whatever `TEST_RUN_DIR` points to. If someone had that variable already set in their shell, that folder would be removed. This is unlikely.
4. "No read in the tests" is checked only by search. A small test could automate it, but `design.md` says nothing replaces the removed checks.

Temporary files: none left
