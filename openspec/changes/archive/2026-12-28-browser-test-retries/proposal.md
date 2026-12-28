## Why

GitHub machines are slow: a browser test failed once in the staging run and passed on re-run, with nothing left to say why. A passing retry should not block the publish, and every failed attempt should leave a trace to read.

## What Changes

- On GitHub only, a failed browser test is retried up to 2 times. If a retry passes, the run reports the test as flaky and succeeds, so staging publishes and the PR check is green.
- On GitHub only, the trace of every failed attempt is kept, also when a retry passes, and both workflows upload it as a run artifact.
- Local runs and `test:e2e` do not change.

Out of scope: finding the cause of the `cards.spec.ts` failure, longer timeouts, local reproduction runs, retries or traces for `test:e2e`, changes to any test.

Dependencies: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `browser-tests`: retries, flaky report and traces of the runs on GitHub.
- `ci-checks`: the workflows upload the traces; `actions/upload-artifact` joins the official actions allowed.

## Impact

- `playwright.config.ts`, `.github/workflows/ci.yml`, `.github/workflows/staging.yml`
- `src/ci.test.ts`, `src/project.test.ts`
- `docs/conventions.md`, `docs/manual-steps.md`
- No new npm dependency.
