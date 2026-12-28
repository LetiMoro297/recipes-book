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
