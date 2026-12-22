# database Specification

## Purpose
Defines the app's persistence foundation: a Cloudflare D1 database, emulated locally, read only by server-side code within D1's limits, and a migration mechanism that later features use to add tables. The domain tables are defined by the `recipe-schema` capability.
## Requirements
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

### Requirement: Migrations are generated and applied
The system SHALL keep its schema in code and provide npm scripts to generate migration files from schema changes (`npm run db:generate`) and to apply pending migrations to the database (`npm run db:migrate`). Migration files SHALL be committed. The initial migration is an empty one that exercises the mechanism; the domain tables (see the `recipe-schema` capability) come in later migrations.

#### Scenario: Apply on a new database
- **WHEN** `npm run db:migrate` is run with `DATABASE_PATH` pointing to a file that does not exist
- **THEN** the command exits with code 0, the file exists, and every committed migration is recorded as applied

#### Scenario: Apply is idempotent
- **WHEN** `npm run db:migrate` is run twice on the same database
- **THEN** both runs exit with code 0 and each migration is recorded exactly once

#### Scenario: Generate from a schema change
- **WHEN** a table is added to the schema and `npm run db:generate` is run
- **THEN** a new migration file appears in the migrations directory and applying it creates that table

### Requirement: Migrations applied at start
`npm start` SHALL apply pending migrations before the server accepts requests, and SHALL NOT start the server if a migration fails.

#### Scenario: Start on a new database
- **WHEN** `npm start` is run with `DATABASE_PATH` pointing to a file that does not exist
- **THEN** the DB file exists with the migration applied once the server answers requests

#### Scenario: Failing migration
- **WHEN** `npm start` is run and applying a migration fails
- **THEN** the process exits with a non-zero code and no server is listening

