## MODIFIED Requirements

### Requirement: Migrations applied at start
`npm run dev` SHALL apply pending migrations before the server accepts requests, and SHALL NOT start the server if a migration fails.

#### Scenario: Start on a new database
- **WHEN** `npm run dev` is run with `D1_STATE_PATH` pointing to a folder that does not exist
- **THEN** once the server answers requests, `GET /schedario` answers HTTP 200

#### Scenario: Failing migration
- **WHEN** `npm run dev` is run on a database with no migration recorded and a table `recipe` already in it
- **THEN** the process exits with a non-zero code and no server is listening
