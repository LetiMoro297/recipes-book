## Context

`playwright.config.ts` fixes `port = 4179` for both `webServer.env.PORT` / `webServer.url` and `use.baseURL`. `e2e/support.ts` already has an async `freePort()` (listen on port 0, read it, close) used by the specs that spawn their own server. Playwright loads the config file in the main process and again in every worker, so a naive "pick a port" at the top of the config would give each process a different port.

## Decisions

- **Pick the port in the config, once per run.** The config computes the port with the existing `freePort()` helper (reused, not duplicated) and stores it in an environment variable (for example `E2E_PORT`), set only if not already set. The main process sets it first; workers inherit the environment and so reuse the same value for `baseURL`. Reason: one source of the port, no extra files, no new dependency.
- **Do not honour a pre-set `E2E_PORT` as a feature.** The variable is only the hand-off from the main process to the workers; it is not documented as a setting. A stale value in a developer's shell would defeat the purpose, so the variable is not meant to be set by hand.
- **Race window accepted.** Between choosing the port and the app binding it another process could take it. The window is milliseconds and the failure is loud (the server does not start), so no retry logic.
- **Database path unchanged.** `data/e2e.db` is under the worktree's own `data/`, so two worktrees never share it.
- **No new runtime or dev dependency.**

## Verification

The suite itself covers "server and tests agree": every test uses `baseURL`. The busy-port and two-simultaneous-runs scenarios need a nested e2e run with a build, too slow and brittle for the suite; they are documented in the README as manual steps and run by the Generator and the Evaluator.

## Risks

- A future config or spec that reads a fixed port would silently diverge: tests must use `baseURL` or the env variable, never a literal port.
