## Context

`playwright.config.ts` has one `e2e` project and four browser projects, run by separate scripts. `ci.yml` and `staging.yml` have twin `checks` jobs (`src/ci.test.ts`, `docs/conventions.md`). Playwright empties `test-results/` (git-ignored) when a run starts.

## Goals / Non-Goals

**Goals:** as in proposal.md.

**Non-Goals:** new reporters or PR annotations: the default summary already lists flaky tests.

## Decisions

- **GitHub is detected by `GITHUB_ACTIONS === 'true'`**, set by GitHub on every run. `CI` is also set by other tools, so it could change local runs.
- **Retries and trace are settings of the browser projects**, not global, so `e2e` is untouched. A command-line flag in the workflows was rejected: the table commands must stay exactly the same in both.
- **Trace mode `retain-on-failure`**: records every attempt and keeps the failed ones. `on-first-retry` and `on-all-retries` were rejected: they miss the first failure, which is the only one of a flaky test.
- **`actions/upload-artifact@v7`** (official, major tag like the others) uploads `test-results/`. The hidden `.last-run.json` is excluded by default, so a clean run has no file: `if-no-files-found: ignore`. Default retention.
- **Condition `!cancelled()`**, not `failure()`: a flaky run succeeds and its trace must be kept.
- **Artifact name `browser-traces-${{ github.run_attempt }}`**: a re-run neither clashes with nor replaces the first attempt's traces.

## Risks / Trade-offs

- [Recording a trace in every test slows slow machines further] → accepted; timeouts stay, the job limit is 30 minutes.
- [A real intermittent bug passes on retry and reaches staging] → it is listed as flaky and its trace is kept.
- [Artifacts of a public repository can be downloaded by others] → the traces hold only synthetic data, fake settings and sessions of a throw-away database; these jobs use no secret.
- [Agents cannot run browsers] → unit tests check the configuration and workflows; the behaviour is a manual step.
