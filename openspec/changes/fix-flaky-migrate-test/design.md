## Context

`migrate.test.ts` runs `execFileSync('npx', ['drizzle-kit', 'generate', ...])`. `npx` resolves the package on every call, adding a process and file lookups. With all unit test files running in parallel workers the test passes the 5 s default timeout of Vitest (about 2 s alone).

## Decisions

- **Call `node_modules/.bin/drizzle-kit` directly.** `drizzle-kit` is already a dev dependency, so the binary exists after `npm ci`; skipping `npx` removes the resolution cost. The path is relative to the project root, which is the working directory of `npm run test:unit` (the test already reads `drizzle/meta/_journal.json` the same way).
- **Timeout on this test only, 30 s** (third argument of `it`). Reason: only this test spawns a process; a low default still catches hangs in the others. Not a global `testTimeout`.
- **No retry.** A retry would hide real failures.
- **No new dependency.**

## Verification

Run `npm run test:unit` several times in a row; to reproduce the contention, run it while the machine is busy (for example the e2e suite in another terminal). The two scenarios are timing and process-level properties: checked by running the suite and by reading the test, no extra automated test.

## Risks

- A different `node_modules` layout (for example a `bin` path that differs on Windows) would break the path: the project targets macOS and Linux CI only.
