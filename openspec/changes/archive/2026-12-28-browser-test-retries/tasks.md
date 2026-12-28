## 1. Configuration

- [x] 1.1 In `playwright.config.ts`, give the browser projects 2 retries and trace `retain-on-failure` only when `GITHUB_ACTIONS` is `true`; `e2e` and timeouts unchanged
- [x] 1.2 In `src/project.test.ts`, test the loaded configuration with and without `GITHUB_ACTIONS`: retries and trace of every project (scenarios "Local run", "End-to-end tests")

## 2. Workflows

- [x] 2.1 Add the upload step after "Browser tests" in the `checks` job of `ci.yml` and `staging.yml` (design.md)
- [x] 2.2 In `src/ci.test.ts`, allow `actions/upload-artifact` in "Official actions only" and test the "Upload step" scenario on both workflows

## 3. Documentation

- [x] 3.1 In `docs/conventions.md`, "Project checks": on GitHub only, retries, flaky report, traces artifact and how to open a trace (trace.playwright.dev)
- [x] 3.2 In `docs/manual-steps.md`, add a step: with a temporary browser test that fails only on its first attempt, `GITHUB_ACTIONS=true npm run test:browser -- <file>` exits 0, reports it flaky and leaves its `trace.zip` in `test-results/`; delete the test after. On GitHub, a flaky run offers the `browser-traces-*` artifact

## 4. Checks

- [x] 4.1 Run the local checks and `openspec validate browser-test-retries --strict`
