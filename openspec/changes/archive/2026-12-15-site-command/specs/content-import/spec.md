## ADDED Requirements

### Requirement: Data update before start and dev
`npm run data:update` SHALL apply the pending migrations and then run the content import, and SHALL exit with code 0 even if the import fails (the errors are printed on the standard error, with a line saying the previous data is kept); a failing migration SHALL make it exit non-zero. `npm start`, `npm run dev` and `npm run site` SHALL run it before starting the server (for `npm run dev`, the Vite dev server), so the database schema and content are up to date when the first request arrives. If it fails, they do not start the server.

#### Scenario: Valid content
- **WHEN** `npm run data:update` is run on a new `DATABASE_PATH` with valid fixtures
- **THEN** it exits with code 0 and the database holds the content of the fixtures

#### Scenario: Invalid content
- **WHEN** a database holds the content of valid fixtures and `npm run data:update` is run with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** it exits with code 0, the errors are printed, and the database still holds the previous content

#### Scenario: Failing migration
- **WHEN** applying a migration fails
- **THEN** `npm run data:update` exits non-zero and does not run the import

#### Scenario: Dev server on an out-of-date database
- **WHEN** `npm run dev` is run (on a free port) with `DATABASE_PATH` pointing to a database file in which no migration has been applied, and valid fixtures in `CONTENT_PATH`
- **THEN** once the dev server answers, `GET /schedario` answers HTTP 200 and the database holds the content of the fixtures

#### Scenario: Invalid content at dev start
- **WHEN** `npm run dev` is run with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** the errors are printed, and the dev server starts and answers requests
