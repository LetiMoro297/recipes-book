## MODIFIED Requirements

### Requirement: Import at start
`npm run dev` SHALL run the content import after the migrations and before the server accepts requests. If the import fails, for any reason, the start SHALL go on: the server starts with an empty database and the errors are printed to the terminal. A failing migration still stops the start.

#### Scenario: Valid content at start
- **WHEN** `npm run dev` is run with `CONTENT_PATH` pointing to valid fixtures and `D1_STATE_PATH` to a new folder
- **THEN** once the server answers requests, `/schedario` shows the recipes of the fixtures

#### Scenario: Invalid content at start
- **WHEN** `npm run dev` is run with `CONTENT_PATH` pointing to fixtures with errors and an empty database
- **THEN** the server answers requests, the errors are in the terminal output, and `/schedario` answers HTTP 200 with no recipe

#### Scenario: Missing content folder at start
- **WHEN** `npm run dev` is run with `CONTENT_PATH` pointing to a folder that does not exist and an empty database
- **THEN** the server answers requests, the error is in the terminal output and the content tables are empty

#### Scenario: Start on a loaded database
- **WHEN** `npm run dev` is run on a database already loaded, with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** the server answers with the content of the database and no import error is printed

### Requirement: Data update before serving
`npm run dev` SHALL run `npm run data:update` before starting the Vite dev server, so the database has its schema and content when the first request arrives. If it fails, the server is not started.

#### Scenario: Dev server on an out-of-date database
- **WHEN** `npm run dev` is run (on a free port) with `D1_STATE_PATH` pointing to a folder that does not exist, and valid fixtures in `CONTENT_PATH`
- **THEN** once the dev server answers, `GET /schedario` answers HTTP 200 and shows the recipes of the fixtures

#### Scenario: Invalid content at dev start
- **WHEN** `npm run dev` is run on an empty database with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** the errors are printed, and the dev server starts and answers requests
