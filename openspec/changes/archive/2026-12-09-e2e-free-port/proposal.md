## Why

Playwright starts the app for the e2e tests on the fixed port 4179. When the port is taken (the same tests run in two worktrees at once, or a leftover server) the run fails loudly, which blocks parallel work in `.worktrees/`.

## What Changes

- The e2e run picks a free port at every run and uses it for the server it starts and for the tests' `baseURL`; 4179 is no longer used.
- `README.md` describes the new behaviour instead of "port 4179".

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `project-checks`: the e2e run no longer depends on a fixed port.

## Impact

- `playwright.config.ts`, and `e2e/support.ts` if the existing `freePort` helper is reused.
- `README.md` (project checks and manual steps).
- No runtime dependency, no change to the app, the other e2e files or the database path.

## Dependencies

None.

## Out of scope

- The ports of the servers the specs spawn themselves (`serve`, `server.spec.ts`): they already use a free port.
- The throw-away database path (`data/e2e.db`): `data/` is per worktree and git-ignored, so worktrees do not share it.
- Running the suite in parallel inside one checkout, CI, browser tests.
