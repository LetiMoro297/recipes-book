## MODIFIED Requirements

### Requirement: Server-side SQLite database file
The system SHALL open a SQLite database from server-side code only. The DB file path SHALL come from the `DATABASE_PATH` environment variable and default to `data/recipes.db` relative to the project root. The directory of the DB file SHALL be created if missing. The default `data/` directory SHALL be git-ignored.

#### Scenario: Default location
- **WHEN** migrations are applied with `DATABASE_PATH` unset
- **THEN** the file `data/recipes.db` exists and `git status` does not list it; test `src/lib/server/db/migrate.test.ts` runs the migration script on an empty temporary location and asserts the file and its tables, and asserts the default path and that it is git-ignored

#### Scenario: Custom location
- **WHEN** migrations are applied with `DATABASE_PATH` pointing to a file in a directory that does not exist yet
- **THEN** the directory and the DB file are created and `data/recipes.db` is not touched

#### Scenario: Foreign keys enforced
- **WHEN** a connection is opened by the system
- **THEN** SQLite foreign key enforcement is on for that connection

#### Scenario: Not reachable from the browser
- **WHEN** the production client bundle is built
- **THEN** it contains no code of the database module
