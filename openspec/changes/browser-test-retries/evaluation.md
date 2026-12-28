## Iteration 1 — 2026-12-28 — PASS

No blocking findings. One limit of the retries is worth a decision (note 1).

### Alignment
Proposal, design, delta specs and tasks agree. The delta specs do not contradict or duplicate the main specs or the ADRs. The two `MODIFIED` requirements in `ci-checks` cover the new allowed action and the new step.

### Checks run
| Command | Result |
|---|---|
| `openspec validate browser-test-retries --strict` | valid |
| `npm run lint` | exit 0 |
| `npm run format:check` | exit 0 |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 87 files, 901 tests passed |
| End-to-end files | None run: no `test:e2e` file covers these scenarios, and browser tests cannot start in the sandbox |
| Temporary browserless Playwright run | Passed, see below |

For the last check, a wrapper config in `$TMPDIR` reused the real `playwright.config.ts`, with its own dummy tests and no web server or global setup. No browser was started.

| Run | Result |
|---|---|
| `GITHUB_ACTIONS=true`, test fails once | Reported flaky, exit 0, one `trace.zip` from the first attempt |
| `GITHUB_ACTIONS=true`, test always fails | 3 attempts, exit 1, three `trace.zip` |
| Variable unset | 1 attempt, exit 1, no trace |
| `GITHUB_ACTIONS=true`, `e2e` project | 1 attempt, exit 1, no trace |

`git status` was clean after these runs.

### Completeness
Tasks: 7/7. Requirements: 5/5.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Retries on GitHub only | Passes on retry | Yes | `playwright.config.ts:46`; `src/project.test.ts:158`; temporary run |
| | Always fails | Yes | same |
| | Local run | Yes | `playwright.config.ts:46-48`; same test; temporary run |
| | End-to-end tests | Yes | `playwright.config.ts:35-41` sets neither; `src/project.test.ts:172-175`; temporary run |
| Trace of every failed attempt | Flaky test | Yes | `playwright.config.ts:48`; `src/project.test.ts:171`; temporary run |
| | Three failures | Yes | same |
| Browser test traces uploaded | Upload step | Yes | `ci.yml:46-53`, `staging.yml:68-75`; `src/ci.test.ts:82` |
| | Flaky run | By configuration; not run on GitHub | same; manual step in `docs/manual-steps.md:160` |
| CI runs on PRs to master | Trigger and permissions, Environment | Yes | workflow otherwise unchanged; unit tests pass |
| | Official actions only | Yes | `src/ci.test.ts:47-52` |
| Project checks fail the PR | Project checks reported | Yes | `src/ci.test.ts:54` |

### Quality
The code follows `design.md` and the conventions. It adds no dependency, dead code or out-of-scope change. The docs are updated.

### Blocking findings
None.

### Non-blocking notes
1. **Retries cannot rescue `add-recipe.spec.ts` once it has saved** (from reading the code, not run).
   - `tests/e2e/browser/add-recipe.spec.ts:33-34` builds the recipe and ingredient names from the project only (`fixtures.ts:60-61`), and the database persists across retries.
   - If the first attempt fails after "Salva la ricetta", the ingredient already exists on the retry. The "Ingredienti nuovi da creare?" screen should then not appear, so both retries fail and the publish stays blocked.
   - The later traces would show this second failure, not the original one. The first attempt's trace is still kept.
   - Changes to tests are out of scope in the proposal, and `design.md` does not list this risk. The Orchestrator may want to raise a follow-up with the human, for example adding `testInfo.retry` to the names.
2. **Behaviour on GitHub is checked automatically only through settings.** The unit tests check the configuration and workflows, as `design.md` states. The manual step covers the flaky case but not "Always fails" or "Three failures"; both passed in the temporary run.
3. **The artifact will also hold `error-context.md` files** that Playwright writes for failed attempts, not only traces.

Temporary files: none left of mine (`$TMPDIR/eval-retries` deleted). Tool caches in `$TMPDIR`, such as `playwright-transform-cache-501` and `node-compile-cache`, were left in place.
