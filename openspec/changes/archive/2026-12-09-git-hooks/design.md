## Context

The repository is used through many worktrees (`.worktrees/<change-id>`) that share one `.git/config`. A fresh worktree has no `node_modules` until `npm ci` runs there. The roadmap named husky for the installation.

## Decisions

- **No husky; committed hooks in `.githooks/`.** husky 9 sets `core.hooksPath` to `.husky/_`, a git-ignored directory that `npm ci` generates in each checkout. Because `core.hooksPath` is shared by all worktrees, a fresh worktree has the setting but not the directory, and git then **silently runs no hook** (verified with a throw-away repository). That breaks the requirement that a hook fails telling to run `npm ci`. Instead `core.hooksPath` is `.githooks`, a directory of committed, executable scripts present in every worktree from the first checkout. husky is not needed for that and is not installed.
- **Installation.** `package.json` gets `"prepare": "git config core.hooksPath .githooks"`, run by `npm ci` and `npm install`. It must not make `npm ci` fail outside a git repository (the failure is reported on stderr, not fatal). `npm ci --ignore-scripts` does not install the hooks; the README says so. Because the setting is shared, one `npm ci` in any checkout of the repository activates the hooks for all its worktrees. The setting lives in the repository's own `.git/config`, so nothing is written outside the repository.
- **Missing dependencies.** Each hook script starts with `#!/bin/sh` and checks that the executable it needs exists in `node_modules/.bin` (relative path: git runs hooks from the worktree root). If not, it prints to stderr a message containing `npm ci` and exits non-zero, so the commit is refused. Otherwise it runs the tool through that path (no `npx`, which could download a package).
- **`pre-commit`**: runs `lint-staged`. The `lint-staged` configuration lives in `package.json`. For every staged file Prettier writes the formatted version (`--ignore-unknown`; files in `.prettierignore` are skipped by Prettier itself); for staged `*.js`, `*.ts` and `*.svelte` files ESLint then runs. lint-staged restages the files Prettier changed and, with partially staged files, keeps unstaged edits intact. Staged files ignored by ESLint (for example under `.worktrees/` or `drizzle/`) must not fail the commit.
- **`commit-msg`**: runs `commitlint --edit "$1"`. `commitlint.config.js` (ESM, the package is `"type": "module"`) extends `@commitlint/config-conventional` with no custom rule. That preset already ignores merge messages (`Merge branch ...`, `Merge pull request ...`), so `git merge --no-ff` works with its default message. The file is at the root so that `ci-pr-checks` can reuse it with `commitlint --from ... --to ...`.
- **Not in the hooks.** Type check and unit tests are slow and stay with the Generator and the Evaluator (`AGENTS.md`, "Checks").
- **Tests.** Everything about the scripts and the configuration can be tested without a real commit: Vitest in `src/githooks.test.ts` spawns the hook scripts in an empty temporary directory (missing dependencies) and runs commitlint on sample messages. The real `git commit` behaviour is a manual step in `README.md`.

## New dependencies

All dev dependencies, none shipped in the app.

| Package | Purpose | Why not existing code or the standard library |
|---|---|---|
| `lint-staged` | Runs Prettier and ESLint on the staged files only, restages the fixes and protects partial staging | A shell loop over `git diff --cached` would lose the partial-staging and restaging handling |
| `@commitlint/cli` | Validates a commit message; reused by CI | A hand-written regex would drop the standard rule set and could not be shared with `ci-pr-checks` |
| `@commitlint/config-conventional` | The Conventional Commits rule set, including the merge-message exemption | Same |

All must install under `engine-strict=true` on Node 26 (`.npmrc`).

## Risks / Trade-offs

- A checkout where `npm ci` never ran has no hooks (the config is not set yet); an agent in a new worktree of a repository that was already set up is protected. The README states the first step.
- lint-staged keeps a backup of the working tree while it runs; the stash stack is shared between worktrees. The Generator checks that `git stash list` is unchanged after a successful commit and after a refused one.
- `core.hooksPath` replaces the default `.git/hooks`; no hook lives there today.
