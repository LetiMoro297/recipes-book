## MODIFIED Requirements

### Requirement: Hooks are never bypassed
The documentation SHALL state that the hooks run on every commit and that `--no-verify` is not allowed.

#### Scenario: Documented
- **WHEN** `AGENTS.md` and `README.md` ("Setup and run") are read
- **THEN** both say the hooks must not be bypassed (`AGENTS.md` already does)

### Requirement: Hook checks by hand are isolated
The manual step in `docs/manual-steps.md` for the git hooks SHALL tell to make its test commits in a throw-away clone (for example under `$TMPDIR`), never on a real branch and never changing the shared `.git/config`, and to delete the clone and every worktree it created afterwards, so no temporary directory is left behind.

#### Scenario: Throw-away clone
- **WHEN** the manual step "Git hooks" of `docs/manual-steps.md` is read
- **THEN** it says to make the test commits in a throw-away clone under `$TMPDIR` (with `npm ci` run there), never on a real branch and never changing the shared `.git/config`, and to delete the clone afterwards; it no longer tells to delete files and commits afterwards

#### Scenario: Worktree cleanup
- **WHEN** the manual step "Git hooks" of `docs/manual-steps.md` is read
- **THEN** its cleanup deletes both `$TMPDIR/hooks-check` and the worktree `$TMPDIR/hooks-check-wt` created by the "Fresh worktree" bullet
