# project-checks Specification

## Purpose
Defines the project checks every change must pass. They complete the evaluation criteria used to judge any change.
## Requirements
### Requirement: Check commands
The project SHALL provide these npm scripts, each exiting 0 when the check passes and non-zero otherwise: `lint` (ESLint), `format:check` (Prettier, check only), `check` (`svelte-check` type check), `test:unit` (Vitest, single run), `test:e2e` (Playwright as a test runner, no browser). A `format` script SHALL rewrite files with Prettier.

#### Scenario: All checks pass
- **WHEN** `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit` and `npm run test:e2e` are run on the repository
- **THEN** all five exit with code 0

#### Scenario: Violations are detected
- **WHEN** a file is changed to contain a lint error, or an unformatted line, or a type error
- **THEN** respectively `npm run lint`, `npm run format:check` and `npm run check` exit with a non-zero code

### Requirement: Unit tests
Unit tests SHALL run with Vitest without a browser and without touching the default database. The initial suite SHALL cover the database connection and the migration mechanism.

#### Scenario: Unit suite
- **WHEN** `npm run test:unit` is run
- **THEN** the suite runs at least one test of the connection (path, directory creation, foreign keys) and one of the migrations (apply, idempotent), and `data/recipes.db` is not created or modified

### Requirement: End-to-end tests
End-to-end tests SHALL run with Playwright as a test runner, without opening a browser: HTTP requests, starting the server, migrations and the built bundle. They SHALL run against the production build started the same way as `npm start`, on a separate throw-away database. The initial suite SHALL cover the home page, the manifest and icons, the service worker script, the server start-up (binding, database creation, failing migration) and the client bundle. Browser tests (Chromium, WebKit) are out of scope until a future CI change.

#### Scenario: E2E without browsers
- **WHEN** `npm run test:e2e` is run on a machine where no Playwright browser is installed
- **THEN** the suite passes without downloading or launching any browser, and `data/recipes.db` is not created or modified

### Requirement: Spec scenarios covered by tests
Each scenario of this change's specs that can be automated SHALL be covered by at least one automated unit or e2e test; the others are checked by documented manual steps.

#### Scenario: Coverage
- **WHEN** the tests and the README are compared with the scenarios of the capabilities `app-runtime`, `database`, `pwa-shell`, `dev-environment` and `project-checks`
- **THEN** every scenario maps to an automated test, a project check command, or an explicit manual step in the README

