## Why

CI of the pull request `develop` -> `master` fails on two tests of `e2e/server.spec.ts`, which pass in the agents' shells. Both depend on the environment:

- `--host 0.0.0.0`: with `CI` set, Vite colours its output (the port is bold), so the plain URL is not found.
- "write nothing in the home and temporary folders": npm and Vite enable Node's compile cache, which creates `node-compile-cache` in `TMPDIR`. The agents' shells set `NODE_DISABLE_COMPILE_CACHE=1`, which hides it.

## What Changes

- The e2e helpers return a server's output without terminal colour codes.
- The "write nothing" test runs its commands with Node's compile cache disabled; it still requires both folders to be empty.

Out of scope: application code, `npm` scripts, the CI workflow, other e2e tests, moving Node's compile cache into the repository for normal use.

Dependencies: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `project-checks`: the end-to-end tests of the server give the same result on CI and on a developer's machine.

## Impact

`e2e/support.ts`, `e2e/server.spec.ts`. No runtime or dependency change.
