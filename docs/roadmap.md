# Roadmap

Maintained by the Orchestrator (see `docs/agents/orchestrator.md`, §3.1, §3.2
and §3.7).

## Changes

Agreed with the human and not yet integrated into `master`.

| Change | Type | Scope | Depends on |
|---|---|---|---|

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them.

- Share the app with friends through Tailscale (private network, HTTPS).
- Seasonality: an ingredient with no months given counts as all year, or must always be asked?
- CI pipeline running the browser e2e tests (Chromium, WebKit).
- Squash merge instead of `git merge --no-ff` when integrating a change into `master` (process change: `docs/agents/orchestrator.md` §3.7, `AGENTS.md`).
- Change worktrees inside the repository (approved, to test): the Orchestrator creates them with `git worktree add .worktrees/<change-id> -b <type>/<change-id> master` and spawns agents with `--environment <path>`, so it can commit in them without Full Access; when `master` changes `.claude/`, the Orchestrator merges `master` into the branch. Next: Orchestrator back to auto mode, test with a throw-away worktree, then update `AGENTS.md` and `docs/agents/orchestrator.md`.
