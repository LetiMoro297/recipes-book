## REMOVED Requirements

### Requirement: End-to-end tests
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: End-to-end test setup
End-to-end tests SHALL run with Playwright as a test runner, without opening a browser: HTTP requests, starting the server, migrations and the built bundle. They SHALL run against the production build started the same way as `npm start`, on a separate throw-away database.

#### Scenario: E2E without browsers
- **WHEN** `npm run test:e2e` is run on a machine where no Playwright browser is installed
- **THEN** the suite passes without downloading or launching any browser, and `data/recipes.db` is not created or modified

### Requirement: End-to-end test coverage
The initial end-to-end suite SHALL cover the home page, the manifest and icons, the service worker script, the server start-up (binding, database creation, failing migration) and the client bundle. Browser tests (Chromium, WebKit) are out of scope until a future CI change.

#### Scenario: Initial suite
- **WHEN** the files of the end-to-end suite are read
- **THEN** they cover the home page, the manifest and icons, the service worker script, the server start-up (binding, database creation, failing migration) and the client bundle, and no test opens a browser
