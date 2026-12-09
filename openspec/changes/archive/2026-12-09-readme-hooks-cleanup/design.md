## Context

The "Fresh worktree" bullet adds the worktree `$TMPDIR/hooks-check-wt` from the clone `$TMPDIR/hooks-check`. The clone owns the worktree's metadata, the worktree directory is a sibling of the clone.

## Decisions

### D1. Delete both directories with one `rm -rf`

The cleanup becomes `rm -rf "$TMPDIR/hooks-check" "$TMPDIR/hooks-check-wt"`. `git worktree remove` is not needed: the clone holding the worktree metadata is deleted too, so nothing dangling is left, and one command stays in line with the current wording.

### D2. Test

`src/project.test.ts` (test "documents the git hooks…") also expects the README to contain the two-path `rm -rf` command.
