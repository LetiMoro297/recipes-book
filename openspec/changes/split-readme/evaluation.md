## Iteration 1 — 2026-12-20 — FAIL

### Alignment
- The proposal, design, tasks and the 17 delta specs agree with each other.
- A script compared every requirement in the main specs that mentions README with the delta specs. Each one has a `MODIFIED` block, with the same scenario count except `dev-environment`.
- `dev-environment` gains one scenario, "Moved sections" (4 → 5). It matches the design.
- No delta spec duplicates or contradicts an existing requirement. ADRs 0002, 0003 and 0004 are still linked correctly.
- `openspec validate split-readme --strict` and `openspec validate --all --strict` pass.

### Checks run
| Command | Result |
|---|---|
| `openspec validate split-readme --strict` | valid |
| `openspec validate --all --strict` | 25 passed, 0 failed |
| `npm run lint` | exit 0 |
| `npm run format:check` | all files formatted |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 493 tests passed |
| e2e | not run: no e2e file covers the change, and it does not touch `src/` runtime code |
| text diff of the base `README.md` against the new files | the moved text is identical, apart from the intended link fixes and the new `Documentation` index (see Quality) |
| `git status` | clean |

### Completeness
Tasks: 8/8. Requirements: all implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| dev-environment / README contents | README sections | Yes in the files, only partly tested | `README.md:3,37,60,89` has Description, Stack, Setup and run and Documentation. The three sections are gone from it. `src/project.test.ts:30-39` checks the presence of the kept headings and links, but nothing checks that the moved sections are absent. |
| dev-environment / README contents | Moved sections | Yes | `docs/conventions.md:3,18`, `docs/content.md:1`, `docs/manual-steps.md:1`. Test: `src/project.test.ts:41-46`. |
| dev-environment / README contents | Documented commands work, CI documented, Run commands documented | Yes | The text is unchanged and sits in `README.md` and `docs/`. The commands are unchanged. |
| dev-environment / README hooks and manual steps | Hooks documented | Pre-existing gap | See non-blocking note 4. |
| ci-checks / Project checks fail the PR | Project checks reported | Yes | `src/ci.test.ts:53-57` reads the table from `docs/conventions.md`. |
| ci-checks / Dependabot alerts only | Manual step documented | Yes | The Dependabot text is in `docs/conventions.md`. |
| ci-checks / CI documented | README states what CI runs | Yes | `src/project.test.ts:64` and the `docs/conventions.md` "Project checks" section. |
| ci-checks / CI documented | Manual step for the first PR | Yes | `docs/manual-steps.md:276` ("CI (first PR to `master`)"). |
| pr-template / Template documented | README mention | Yes | `src/pr-template.test.ts:34-38` reads `docs/conventions.md`. |
| git-hooks / Hooks are never bypassed | Documented | Yes | `README.md` "Setup and run"; `src/project.test.ts:54-60`. |
| git-hooks / Hook checks by hand are isolated | Throw-away clone, Worktree cleanup | Yes | `docs/manual-steps.md:258`. Test: `src/project.test.ts:56-60`. |
| 12 other capabilities | Manual-step scenarios (back-button, card-index, cookbook-home, ingredient-page, photo-frame, pwa-shell, recipe-page, shopping-list, site-layout, site-menu, ingredient-list, app-runtime) | Yes | The deltas now cite `docs/manual-steps.md`. The steps exist unchanged in that file. |
| project-checks / Spec scenarios covered by tests | Coverage | Yes | The delta cites `docs/manual-steps.md`. |

### Quality
- The move is faithful, per the diffs of the old `README.md` against the new files. The only changes are:
  - the `#` titles;
  - links: `../README.md#setup-and-run`, `../AGENTS.md`, `adr/…`, `docs/content.md`;
  - the new `## Documentation` index.
- The index is short and has one link per file, as the design asks.
- The tests are small and read the file that now holds the text.
- No link in `README.md` or the new files is broken. `grep -rn README` outside the process docs and `openspec/` finds only roadmap entries that name the change and one `../README.md#setup-and-run` link.
- Process docs are out of scope, as the proposal says. They still point to `README.md` sections, and the roadmap tracks the follow-up.
- No change outside scope. No dependency added.

### Blocking findings
1. [behaviour] `src/project.test.ts:30-39` — the scenario "README sections" (`openspec/changes/split-readme/specs/dev-environment/spec.md`, requirement "README contents") says the sections coding conventions, content, manual steps and project checks "are no longer in" `README.md`. The test only checks that the headings that stay are present and that the index links exist. Nothing automated checks that the moved sections are gone. This can be automated, and `project-checks` requires every automatable scenario to be covered by a test. To reproduce: re-add `## Manual steps` to `README.md`. All unit tests still pass. Expected: a negative assertion for `## Coding conventions`, `## Content`, `## Manual steps` and `## Project checks` in `README.md`. The old test `documents every section in the README` checked only presence too, but this change introduces the "no longer in it" scenario.

### Non-blocking notes
1. The `ci-checks` scenario titles "README states what CI runs" and "README mention" (`pr-template`) now describe `docs/conventions.md`. They were kept so the names match the main specs.
2. `docs/manual-steps.md:219` says "run the commands of 'Setup and run' and then every project check". It is verbatim and still understandable. Naming the files would help, and `trim-manual-steps` can do it.
3. The design says "heading levels kept (`##` sections, `###` steps)". In `docs/content.md` and `docs/manual-steps.md` the old `##` section became the `#` title, and `manual-steps.md` goes from `#` straight to `###`. It is harmless, and every test and link works.
4. Pre-existing: the dev-environment scenario "Hooks documented" demands that the README setup section state "that the manual steps cover them". It never did, before or after this change, and the new `Documentation` index is outside "Setup and run". Worth a later spec fix.
5. The "Moved sections" scenario ("text unchanged by the move") is checked by headings only. That is reasonable for a one-off move.

Temporary files: none left
