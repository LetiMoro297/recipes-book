## ADDED Requirements

### Requirement: Hook checks by hand are isolated
The README manual step for the git hooks SHALL tell to make its test commits in a throw-away clone (for example under `$TMPDIR`), never on a real branch and never changing the shared `.git/config`, and to delete the clone afterwards.

#### Scenario: Throw-away clone
- **WHEN** the README's manual step "Git hooks" is read
- **THEN** it says to make the test commits in a throw-away clone under `$TMPDIR` (with `npm ci` run there), never on a real branch and never changing the shared `.git/config`, and to delete the clone afterwards; it no longer tells to delete files and commits afterwards
