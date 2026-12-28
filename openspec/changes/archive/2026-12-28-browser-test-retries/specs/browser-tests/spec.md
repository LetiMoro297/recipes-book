## ADDED Requirements

### Requirement: Retries on GitHub only
In a GitHub Actions run, a failed browser test SHALL be retried up to 2 times. One that passes on a retry SHALL be reported as flaky and SHALL NOT fail the run. Elsewhere, and in `test:e2e` everywhere, no test SHALL be retried. Test timeouts SHALL NOT change.

#### Scenario: Passes on retry
- **GIVEN** a run with `GITHUB_ACTIONS=true`
- **WHEN** a browser test fails once and passes on the retry
- **THEN** the summary counts it as flaky and `npm run test:browser` exits 0

#### Scenario: Always fails
- **GIVEN** a run with `GITHUB_ACTIONS=true`
- **WHEN** a browser test fails every time
- **THEN** it runs 3 times, is reported as failed and `npm run test:browser` exits non-zero

#### Scenario: Local run
- **GIVEN** `GITHUB_ACTIONS` is not set
- **WHEN** a browser test fails
- **THEN** it runs once and no trace is recorded

#### Scenario: End-to-end tests
- **GIVEN** a run with `GITHUB_ACTIONS=true`
- **WHEN** a test of `npm run test:e2e` fails
- **THEN** it runs once and no trace is recorded

### Requirement: Trace of every failed attempt
In a GitHub Actions run, the browser tests SHALL keep a trace of every failed attempt, the first one included, also when a later attempt passes. An attempt that passes SHALL leave no trace.

#### Scenario: Flaky test
- **GIVEN** a run with `GITHUB_ACTIONS=true`
- **WHEN** a browser test fails once and passes on the retry
- **THEN** `test-results/` holds one `trace.zip` for that test, of the failed attempt

#### Scenario: Three failures
- **GIVEN** a run with `GITHUB_ACTIONS=true`
- **WHEN** a browser test fails every time
- **THEN** `test-results/` holds three `trace.zip` for that test
