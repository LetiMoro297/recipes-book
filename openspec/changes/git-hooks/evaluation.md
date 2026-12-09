## Iteration 1 — 2026-12-09 — PASS

### Alignment
Proposal, design, tasks and both delta specs agree with each other, with `dev-environment` in `openspec/specs/` and with the ADRs. The `dev-environment` delta modifies the README requirement without duplicating it. `AGENTS.md`, `docs/` and `.claude/` untouched.

### Checks run
| Command | Result |
|---|---|
| `openspec validate git-hooks --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 26 files, 288 tests pass |
| `npm ci --dry-run --ignore-scripts` | lockfile consistent; no `husky` |
| Real commits in a throw-away clone under `$TMPDIR` | all scenarios behave as specified |
| `git status`, `git stash list` in the worktree | clean; stash empty |

### Completeness
Tasks: 5/5. Requirements: 5/5.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Hooks installed | Hook files | yes | `.githooks/*` mode 100755, `#!/bin/sh`; `src/githooks.test.ts:12` |
| Hooks installed | Installation | yes | `prepare` sets `core.hooksPath` to `.githooks`; no `husky` (test line 41) |
| Pre-commit | Unformatted file is fixed | yes | real commit: `export const a = 1;` |
| Pre-commit | Lint error refuses the commit | yes | `no-var`, `no-explicit-any`, exit 1, no commit |
| Pre-commit | Only staged files | yes | unstaged `bad.ts` unchanged |
| Pre-commit | Ignored and non-code files | yes | `docs/a.txt`, `content/b.yaml`, `n.md` committed |
| Pre-commit | Nothing else runs | yes | lint-staged config, `.githooks/pre-commit`; test line 57 |
| Commit-msg | Valid message | yes | `feat: z`, `chore: add x` accepted |
| Commit-msg | Invalid message | yes | `added some hooks` refused (`subject-empty`, `type-empty`) |
| Commit-msg | Merge message | yes | `Merge branch 'side' into chore/git-hooks` accepted |
| Commit-msg | Config shared with CI | yes | `githooks.test.ts:34` |
| Missing dependencies | Fresh worktree | yes | test line 20 and manual run: non-zero, `npm ci` on stderr |
| Missing dependencies | Fresh worktree, real commit | yes | new worktree without `node_modules` refused the commit |
| Never bypassed | Documented | yes | README "Setup and run"; `src/project.test.ts` |
| README | Hooks documented | yes | README setup paragraph and "Manual steps" > "Git hooks" |

### Quality
Minimal scripts and config, no `npx`, check of `node_modules/.bin` as designed; no custom commitlint rule; only the three dependencies in `design.md`; nothing outside scope.

### Blocking findings
None.

### Non-blocking notes
1. `prepare` is `git config --local core.hooksPath .githooks || echo 'git hooks not installed' >&2`, not the plain command in `tasks.md`. Reasonable for "not fatal outside a git repository", but untested: the test only checks the string.
2. The commitlint rejection test asserts only `type-empty`. Cosmetic.
3. The README manual step says "delete the files and the commits afterwards"; risky for an agent committing on a real branch. A throw-away clone would be safer.

## Iteration 2 — 2026-12-09 — PASS

Judged at `5a04a15`, after merging the session branch with a conflict in `README.md`, resolved by keeping both sides (Commits line pointing to the `commit-msg` hook; PR template line). The diff against the session branch holds only `git-hooks` content, no conflict markers.

### Checks run
`openspec validate git-hooks --strict` valid; `lint`, `format:check` pass; `check` 0 errors; `test:unit` 27 files, 292 passed; `content:import` 1 recipe, 3 ingredients; `npm ci --dry-run --ignore-scripts` consistent, no `husky`; real commits in a `$TMPDIR` clone: all scenarios as specified; worktree clean, stash empty.

### Completeness
Tasks: 5/5. Requirements: 5/5. All 15 scenarios satisfied, with the same evidence as iteration 1 (test lines shifted by the merge: `githooks.test.ts:13`, `:19`, `:23`, `:41`, `:46`, `:60`; `project.test.ts:45`).

### Blocking findings
None.

### Non-blocking notes
1–3. As in iteration 1 (untested `prepare` fallback; commitlint test asserts only `type-empty`; README manual step commits and deletes on a real branch).
4. Incident: the first real-commit attempt ran in the evaluated worktree because `mktemp` failed in the sandbox. Test commits, a `side` branch and a merge were created on `chore/git-hooks`, then undone with `git reset --hard 5a04a15`; `side` and `src/y.ts` removed. Final state verified: head `5a04a15`, clean, stash empty. The check was then repeated in a `$TMPDIR` clone.
