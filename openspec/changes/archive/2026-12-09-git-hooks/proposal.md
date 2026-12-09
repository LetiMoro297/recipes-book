## Why

`AGENTS.md` and `README.md` already say that git hooks run on every commit and must never be bypassed, but no hook exists. Formatting, lint and commit-message mistakes are caught only later, by the checks or by the review. The hooks close the gap cheaply: they run only on the staged files and on the commit message.

## What Changes

- `pre-commit` hook: runs Prettier (write) and ESLint on the **staged files only** (lint-staged); it does not run the type check or the unit tests.
- `commit-msg` hook: validates the message against Conventional Commits (commitlint); merge messages are accepted. The commitlint configuration is a root file that the future `ci-pr-checks` change reuses for the PR commits.
- The hooks are committed scripts in `.githooks/`. `npm ci` (script `prepare`) points the repository's `core.hooksPath` to that directory.
- When the dependencies are missing (fresh worktree, before `npm ci`), a hook fails with a message telling to run `npm ci`, instead of being silently skipped.
- New dev dependencies: `lint-staged`, `@commitlint/cli`, `@commitlint/config-conventional`.
- `README.md` documents the hooks and their manual checks; `AGENTS.md` is already accurate and is not touched.

## Capabilities

### New Capabilities

- `git-hooks`: the pre-commit and commit-msg hooks, how they are installed, and their failure when the dependencies are missing.

### Modified Capabilities

- `dev-environment`: the README requirement also covers the hooks (installed by `npm ci`, what they check).

## Impact

New `.githooks/pre-commit`, `.githooks/commit-msg`, `commitlint.config.js`, a `lint-staged` configuration, a test file for the hooks; `package.json` (`prepare` script, three dev dependencies) and `package-lock.json`; `README.md`. No application code, data, schema or CI change.

## Dependencies

None. `ci-pr-checks` depends on this change.

## Out of Scope

Type check, unit tests, e2e tests or `openspec validate` in the hooks; the CI workflow and running commitlint in CI (`ci-pr-checks`); a `pre-push` hook; any change to `AGENTS.md`, `docs/agents/` or `.claude/`; rewriting or fixing past commits that do not satisfy commitlint.
