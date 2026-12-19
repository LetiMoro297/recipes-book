## Why

The unit test "creates a table added to a schema through a generated migration" (`src/lib/server/db/migrate.test.ts`) spawns `npx drizzle-kit generate`. Alone it takes about 2 s; under full-suite CPU contention it exceeds Vitest's default 5 s timeout and fails at random, so `npm run test:unit` is not reliable.

## What Changes

- The test calls the local `node_modules/.bin/drizzle-kit` directly instead of going through `npx` (no package resolution, one process less).
- The test gets an explicit 30 s timeout.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `project-checks`: the unit suite passes reliably under load.

## Impact

- `src/lib/server/db/migrate.test.ts` only.
- No runtime or dev dependency, no change to the app, the migrations or the global Vitest configuration.

## Dependencies

None.

## Out of scope

- A global `testTimeout` in `vite.config.ts`: the other tests are fast and a low default still catches hangs.
- Other tests, the e2e suite, CI.
