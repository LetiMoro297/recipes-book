# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on |
|---|---|---|---|

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them.

- Share the app with friends through Tailscale (private network, HTTPS).
- Seasonality: an ingredient with no months given counts as all year, or must always be asked?
- CI pipeline running the browser e2e tests (Chromium, WebKit).
- E2e tests always use port 4179: checks running in parallel worktrees can collide.
- Process: `develop` as the integration branch (sessions start from it and merge into it); the human opens PRs `develop` → `master` when they choose and merges only with green CI; agents never use `--no-verify`; Orchestrator reads the CI result.
- Git hooks: husky + lint-staged (Prettier, ESLint on staged files) on `pre-commit`, commitlint (Conventional Commits) on `commit-msg`. After the `develop` process change.
- CI (GitHub Actions) on PRs to `master`: all project checks, `openspec validate --all --strict`, commitlint on the PR commits, `npm audit` as a warning only; Dependabot alerts. After the `develop` process change.
