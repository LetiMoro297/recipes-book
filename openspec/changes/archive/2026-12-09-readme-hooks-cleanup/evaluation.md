## Iteration 1 — 2026-12-09 — PASS

### Alignment
The proposal, design, delta spec and tasks agree with each other. The delta spec MODIFIES the existing requirement "Hook checks by hand are isolated" in `openspec/specs/git-hooks/spec.md`. It keeps the "Throw-away clone" scenario and adds "Worktree cleanup". Nothing contradicts or duplicates another requirement or an ADR. No new dependency is added.

### Checks run
| Command | Result |
|---|---|
| `openspec validate readme-hooks-cleanup --strict` | valid |
| `npm run lint` | passes, no output |
| `npm run format:check` | all files use Prettier code style |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 28 files, 302 tests passed |
| e2e | not run: the change touches only README text and a unit test |
| `git status` | clean |

### Completeness
Tasks: 2/2. Requirements: 1/1 (the one modified requirement).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Hook checks by hand are isolated | Throw-away clone | yes, behaviour unchanged | `README.md:233-235` still says to use a throw-away clone under `$TMPDIR`, with `npm ci` there, never on a real branch and never changing the shared `.git/config`. It also says to delete the clone afterwards. The existing assertion `src/project.test.ts:50` covers the clone command. |
| Hook checks by hand are isolated | Worktree cleanup | yes | `README.md:235` reads ``Delete the clone and the worktree afterwards (`rm -rf "$TMPDIR/hooks-check" "$TMPDIR/hooks-check-wt"`)``. The path `$TMPDIR/hooks-check-wt` matches the worktree made by the "Fresh worktree" bullet at `README.md:245`. The new assertion at `src/project.test.ts:51` checks the two-path `rm -rf` string and passes. |

### Quality
- The diff matches design D1 (one `rm -rf` deleting both directories) and D2 (one assertion in the existing test). It touches only the one README sentence and one test line, plus the change artifacts.
- No dead code, no duplication, no change outside scope.
- The README line is long, but Prettier accepts it.

### Blocking findings
None.

### Non-blocking notes
None.
