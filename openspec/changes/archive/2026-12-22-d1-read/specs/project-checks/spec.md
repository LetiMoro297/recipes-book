# Spec Delta

## MODIFIED Requirements

### Requirement: Unit tests
Unit tests SHALL run with Vitest without a browser and without touching the default database. The suite SHALL cover the local D1 database and the migration mechanism.

#### Scenario: Unit suite
- **WHEN** `npm run test:unit` is run
- **THEN** the suite runs at least one test of the local database (location, foreign keys) and one of the migrations (apply, idempotent), and `data/d1` is not created or modified

### Requirement: End-to-end test setup
End-to-end tests SHALL run with Playwright as a test runner, without opening a browser: HTTP requests, starting the server, migrations and the built bundle. They SHALL run against the production build started the same way as `npm start`, on a separate throw-away database.

#### Scenario: E2E without browsers
- **WHEN** `npm run test:e2e` is run on a machine where no Playwright browser is installed
- **THEN** the suite passes without downloading or launching any browser, and `data/d1` is not created or modified
