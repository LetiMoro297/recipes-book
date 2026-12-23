## MODIFIED Requirements

### Requirement: End-to-end test setup
End-to-end tests SHALL run with Playwright as a test runner, without opening a browser: HTTP requests, starting the server, migrations and the built bundle. They SHALL run against the production build, served by `vite preview` after `npm run data:update`, on a separate throw-away database.

#### Scenario: E2E without browsers
- **WHEN** `npm run test:e2e` is run on a machine where no Playwright browser is installed
- **THEN** the suite passes without downloading or launching any browser, and `data/d1` is not created or modified
