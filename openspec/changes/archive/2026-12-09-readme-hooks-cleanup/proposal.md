## Why

The README manual step "Git hooks" makes `git worktree add ../hooks-check-wt` inside `$TMPDIR` (bullet "Fresh worktree"), but its cleanup only deletes `$TMPDIR/hooks-check`. `$TMPDIR/hooks-check-wt` stays behind, against `AGENTS.md` ("temporary files are deleted when done").

## What Changes

- `README.md`, manual step "Git hooks": the cleanup sentence also deletes `$TMPDIR/hooks-check-wt`.
- The requirement "Hook checks by hand are isolated" says that the worktree is deleted too.
- No new runtime dependency.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `git-hooks`: the requirement "Hook checks by hand are isolated" also covers the worktree created by the manual step.

## Dependencies

None.

## Out of scope

- Any other change to the manual step, the hooks or their other requirements.
- Other manual steps of the README.

## Impact

- `README.md`: one sentence.
- `src/project.test.ts`: one assertion on the README text.
