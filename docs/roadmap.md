# Roadmap

Maintained by the Orchestrator (see `docs/agents/orchestrator.md`, §3.1, §3.2
and §3.7).

## Changes

Agreed with the human and not yet integrated into `master`.

| Change | Type | Scope | Depends on |
|---|---|---|---|
| bootstrap-project | chore | SvelteKit + TypeScript project scaffold: npm, SQLite, built as a PWA (desktop browser now, iPhone home screen later), self-hosted on the human's PC, single user, no login. npm and Playwright caches in `.cache/` (git-ignored); Playwright browsers: Chromium and WebKit only. `README.md` with project description, stack, coding conventions and project checks (lint, format, type check, tests), which also complete the evaluation criteria. | none |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them.

- Share the app with friends through Tailscale (private network, HTTPS).
- Seasonality: an ingredient with no months given counts as all year, or must always be asked?
- CI pipeline running the browser e2e tests (Chromium, WebKit).
