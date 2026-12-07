## MODIFIED Requirements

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
