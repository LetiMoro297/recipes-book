## Why

`develop` reaches `master` only through a PR the human merges by hand "only when CI is green" (`AGENTS.md`, "Git conventions"), and the PR template already carries the item "CI is green" (`pr-template`). No CI exists yet: nothing runs the project checks on that PR, so the rule cannot be applied. The commit conventions are enforced locally by the hooks only, and a dependency with a known vulnerability would go unnoticed.

## What Changes

- Add the GitHub Actions workflow `.github/workflows/ci.yml`, run on every PR to `master`, with four jobs:
  - `checks`: lint, formatting, types, unit tests and e2e tests (the commands of the `README.md` "Project checks" table), all reported even when one fails. No browser is installed.
  - `openspec`: `openspec validate --all --strict`.
  - `commitlint`: every commit of the PR against `commitlint.config.js` (from `git-hooks`).
  - `audit`: `npm audit`; vulnerabilities are a warning, never a failure.
- New dev dependency `@fission-ai/openspec`, so that CI runs the validation with the locked version (the project only uses the human's global install today).
- Dependabot: no configuration file. The human enables Dependabot alerts in the GitHub settings; `README.md` documents that manual step.
- `README.md`: what CI runs and which results fail the PR, the Dependabot manual step, a manual step "CI" for the first PR. The `AGENTS.md` sentence "CI runs all of them on every PR to `master`" stays accurate and is not touched.
- `README.md`, manual step "Git hooks": the test commits are made in a throw-away clone under `$TMPDIR`, never on a real branch and never changing the shared `.git/config`, instead of "delete the files and the commits afterwards".

## Capabilities

### New Capabilities

- `ci-checks`: the CI workflow on PRs to `master`: when it runs, which checks it makes, which fail the PR and which only warn, and the Dependabot policy.

### Modified Capabilities

- `dev-environment`: the README requirement also covers CI (what it runs, the Dependabot manual step, the CI manual step).
- `git-hooks`: the manual hook checks are made in a throw-away clone.

## Dependencies

`git-hooks` (merged): CI reuses its `commitlint.config.js` with no extra option.

## Out of Scope

- Browser e2e tests and downloading browsers in CI (roadmap Ideas).
- A Dependabot configuration file, automatic dependency-update PRs, security-update settings other than the alerts the human enables by hand.
- CI on pushes, on other branches or on PRs to branches other than `master`; deployments; releases; caching of `node_modules` or of the npm cache.
- Requiring the CI jobs through a branch-protection rule (the human merges by hand when CI is green).
- Changing `AGENTS.md`, `docs/agents/` or `.claude/`; rewriting past commits.
- Running CI itself: it cannot run before the first PR `develop` → `master`; the Evaluator reads the workflow.

## Impact

New `.github/workflows/ci.yml`, new unit test `src/ci.test.ts`, `package.json` and `package-lock.json` (one dev dependency), `README.md`, `src/project.test.ts`. No application code, data or schema change.
