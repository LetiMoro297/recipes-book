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

## Iteration 2 — 2026-12-20 — FAIL

### Alignment
- The proposal, design, tasks and delta specs agree. The design's placement of each part matches the files: PR template and Dependabot in `docs/conventions.md`, git hooks in the README, the "Git hooks" step in `docs/manual-steps.md`.
- The delta specs cover every `README.md` mention in the main specs. The per-file line counts match for all 17 capabilities.
- No delta line points to the README for a manual step. The remaining `README` mentions are intentional: the README's contents, its setup section, `docs/` and `AGENTS.md`.
- The ADRs are not contradicted. The links to ADR 0002 and 0004 in `docs/content.md` resolve.
- **One defect**: the delta spec `dev-environment` has a scenario the README does not satisfy (finding 1).

### Checks run
| Command | Result |
|---|---|
| `openspec status --change split-readme` | 4/4 artifacts complete |
| `openspec validate split-readme --strict` | valid |
| `npm run lint` | pass (exit 0) |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 493 tests passed |
| Verbatim comparison, base `README.md` vs the new files | identical except the intended edits (below) |
| `git status --short` | clean (0 entries) |

The e2e files were not run: no e2e file covers the change's scenarios, and `tasks.md` 2.4 says the same.

The verbatim comparison shows only these differences:
- Links: `(#setup-and-run)` → `../README.md#setup-and-run`, `AGENTS.md` → `../AGENTS.md`, `docs/adr/…` → `adr/…`, `(#content)` → `docs/content.md` (two rows of the variables table).
- Headings: `## Content` and `## Manual steps` became `# …` titles.
- One trailing blank line was dropped.

### Completeness
Tasks: 8/8 (1.1–1.3, 2.1–2.4, 3.1; the checklist has 8 items, and the spec check in 3.1 was done). Requirements: 17 of 18 delta capabilities are implemented. `dev-environment` has 2 requirements and one scenario is unmet (finding 1).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| dev-environment: README contents | README sections | yes | `README.md:3,37,45,89` (Description, Stack, Setup and run, Documentation); `src/project.test.ts:30-42` |
| dev-environment: README contents | Moved sections | yes | `docs/conventions.md:3,18`, `docs/content.md:1`, `docs/manual-steps.md:1`; `src/project.test.ts:44-49`; the verbatim diff above |
| dev-environment: README contents | Documented commands work | yes | The commands are unchanged text; the moved check commands still exist in `package.json` |
| dev-environment: README contents | CI documented | yes | `docs/conventions.md:18-38`; `docs/manual-steps.md:276`; `src/project.test.ts:67-69` |
| dev-environment: README contents | Run commands documented | yes | `README.md:77-87`; `docs/manual-steps.md:189` |
| dev-environment: README hooks and manual steps | Hooks documented | **no** | `README.md:61-69`; see finding 1 |
| ci-checks (Dependabot, CI, README states what CI runs) | all | yes | `docs/conventions.md`; `src/ci.test.ts:53-57` |
| pr-template | README mention | yes | `docs/conventions.md`; `src/pr-template.test.ts:34-40` |
| git-hooks | hooks documentation, manual step | yes | `src/project.test.ts:57-64` |
| The other 12 capabilities (manual-step pointers) | all | yes | Delta lines now cite `docs/manual-steps.md`; the manual steps exist there |

### Quality
- The move is a pure relocation and the three tests read the file that now holds each text.
- The new test `project.test.ts` also asserts that the moved headings are gone from the README, which is useful.
- No dead code. There are no changes outside the scope: process documents were left untouched, as the proposal says.

### Blocking findings
1. [spec] `README.md:61-69` / `openspec/changes/split-readme/specs/dev-environment/spec.md` ("Hooks documented") — the scenario says the README's setup section states "that the manual steps (`docs/manual-steps.md`) cover them". The hooks paragraph says nothing about the manual steps; the only mention in the README is the index line at `README.md:93`. The same wording was already in the main spec, and the original README did not satisfy it either, but this change rewrites the scenario and adds the `docs/manual-steps.md` pointer, so it must hold. The scenario is also not covered by a test, because `src/project.test.ts:57-64` only checks the strings `npm ci --ignore-scripts` and `git commit --no-verify`. To reproduce, read the paragraph "`npm ci` also installs the git hooks…" in `README.md` and look for a mention of the manual steps. Expected: either a short sentence there pointing to the "Git hooks" step in `docs/manual-steps.md` (plus a test line), or the scenario reworded so it does not demand it. The choice between the two is the Planner's or the human's: the text is meant to move verbatim, but the spec must hold.

### Non-blocking notes
- `docs/manual-steps.md:219` says "run the commands of 'Setup and run' and then every project check". After the split these are in the README and in `docs/conventions.md`, and the text has no link. The design keeps the text verbatim and `trim-manual-steps` follows, so it can be fixed there.
- `docs/manual-steps.md` now jumps from `#` straight to `###` for its steps, and `docs/content.md` has `#` and `###`. The design says to keep the heading levels, and tasks 1.1 says to put each file under a `#` title, so this is consistent. It would be tidier to add an `##` level when the text is next trimmed.
- The "Moved sections" scenario (text unchanged except links) has no automated test. I checked it by hand with the diff above.
- Temporary files: I created some in `$TMPDIR` and deleted them. Temporary files: none left.

## Iteration 3 — 2026-12-20 — PASS

### Alignment
- The proposal, design, tasks and delta specs agree with each other.
- All 17 delta specs cover every `README.md` mention in `openspec/specs/`. Each MODIFIED requirement header matches a main-spec header.
- Each modified requirement keeps its main-spec scenarios. The only difference is the new scenario `Moved sections` in `dev-environment`.
- `AGENTS.md` and the process documents are untouched, as the scope says. Their stale `README.md` references are accepted in the proposal and listed in `docs/roadmap.md`.
- No ADR is affected.

### Checks run
| Command | Result |
|---|---|
| `openspec status --change split-readme` / `instructions apply` | OK, all artifacts present |
| `openspec validate split-readme --strict` | valid |
| `npm run lint` | exit 0 |
| `npm run format:check` | all files formatted |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 493 tests passed |
| E2E | not run: no e2e file covers this change, and the diff in `src/` is three unit-test files |
| Section-by-section comparison with `README.md` on the base branch | see Completeness |
| `git status` after the checks | clean |

### Completeness
Tasks: 9/9. Requirements: 17 main specs updated, plus the new `Moved sections` scenario.

- **Content:** `docs/content.md` equals the old "Content" section. Only the title level and the two ADR links differ (`docs/adr/…` became `adr/…`).
- **Manual steps:** `docs/manual-steps.md` equals the old "Manual steps" section character for character.
- **Conventions and checks:** `docs/conventions.md` equals the old "Coding conventions" and "Project checks" sections. Only the two links differ (`../README.md#setup-and-run`, `../AGENTS.md`).
- **README:** it keeps Description, Stack and Setup and run, and adds a `## Documentation` index with three links.
- **README links:** the `#content` links now point to `docs/content.md`. The hooks paragraph links to `docs/manual-steps.md#git-hooks`, and that heading exists.
- **Link check:** every relative link in `README.md` and the three new files resolves.
- **Stale references:** no `README` reference is left stale in `docs/` outside the process documents and `docs/roadmap.md`, or in `src/`.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| dev-environment: README contents | README sections | yes | `src/project.test.ts:30-42` (README headings, index links, files exist, moved headings absent) |
| dev-environment: README contents | Moved sections | yes | `src/project.test.ts:44-49`. The "text unchanged" part was verified by my diff above. |
| dev-environment: README contents | Documented commands, Run commands | yes | The README "Setup and run" section is unchanged. The commands are in README and `docs/conventions.md`. |
| dev-environment: README contents | CI documented | yes | `docs/conventions.md`, `docs/manual-steps.md` |
| dev-environment: README hooks and manual steps | Hooks documented | yes | `src/project.test.ts:57-70`, `README.md:60-67` |
| ci-checks: Project checks fail the PR | Project checks reported | yes | `src/ci.test.ts:53-56` reads the table from `docs/conventions.md` |
| ci-checks: Dependabot alerts only, CI documented | Manual step documented, README states what CI runs, Manual step for the first PR | yes | `docs/conventions.md` (Dependabot paragraph, Project checks), `docs/manual-steps.md` ("CI" step), `src/project.test.ts` (ci.yml mention) |
| pr-template: Template documented | README mention | yes | `src/pr-template.test.ts:34-38` |
| git-hooks: Hooks are never bypassed, Hook checks by hand are isolated | Documented, Throw-away clone, Worktree cleanup | yes | `src/project.test.ts:57-70`. Strings are in `docs/manual-steps.md`, and `--no-verify` is in README. |
| project-checks: Spec scenarios covered by tests | Coverage | yes | Manual steps are in `docs/manual-steps.md`. |
| 11 other capabilities (back-button, card-index, cookbook-home, ingredient-list, ingredient-page, photo-frame, pwa-shell, recipe-page, shopping-list, site-layout, site-menu) and app-runtime | Manual scenarios | yes | The delta only changes "manual step in `README.md`" to `docs/manual-steps.md`. The text is unchanged and the moved steps exist there. |

### Quality
- The change is a relocation, as `design.md` requires: text moved verbatim, heading levels kept, and only links changed.
- Tests read each string from the file that now holds it. No dead code, no new dependency, nothing outside the scope.
- The README index is short and has no other prose, as designed.

### Blocking findings
None.

### Non-blocking notes
1. `openspec/specs/dev-environment/spec.md:4` (Purpose) still says "what the README documents". It is not a requirement, and a delta cannot change it. It could be reworded when the change is archived.
2. The scenario name `README mention` in `pr-template` and `README states what CI runs` in `ci-checks` now refers to `docs/conventions.md`. The names are kept so the MODIFIED headers match the main specs. This is harmless.
3. Process documents and the `evaluator-verify` skill still point to `README.md` sections ("Content", "conventions, project checks"). This is out of scope and tracked in `docs/roadmap.md:54`.

Temporary files: none left
