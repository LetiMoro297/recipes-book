# Spec Delta

## ADDED Requirements

### Requirement: Database in D1
The system SHALL read its data only from a Cloudflare D1 database, reached from server-side code only. Locally D1 SHALL be emulated, with its data in the folder given by `D1_STATE_PATH`, default `data/d1` relative to the project root, created if missing and git-ignored. The commands and the site SHALL use the same local database.

#### Scenario: Default location
- **WHEN** `D1_STATE_PATH` is unset and the default folder is asked for
- **THEN** it is `data/d1`, and git ignores it

#### Scenario: Custom location
- **WHEN** `npm run db:migrate` is run with `D1_STATE_PATH` set to a folder that does not exist
- **THEN** the folder is created with the database in it, and `data/d1` is not created or modified

#### Scenario: Commands and site share the database
- **WHEN** `npm run data:update` is run with a `D1_STATE_PATH` and a valid content, then the production build and the dev server are each started with the same `D1_STATE_PATH`
- **THEN** `GET /schedario` on each shows the recipes that were loaded

#### Scenario: Foreign keys enforced
- **WHEN** a row naming a recipe that does not exist is inserted in `recipe_step`
- **THEN** the insert is refused

#### Scenario: YAML files not read by the site
- **WHEN** a recipe's YAML file is changed after the load and its page is requested
- **THEN** the page shows the content of the database

#### Scenario: Not reachable from the browser
- **WHEN** the production client bundle is built
- **THEN** it contains no code of the database module

### Requirement: Bounded database calls per page
Every page SHALL make at most 5 calls to D1 per request, whatever the number of recipes and ingredients; statements sent together in one batch count as one call. No statement SHALL have more than 100 bound parameters.

#### Scenario: Many recipes
- **WHEN** the database holds 120 recipes, each with 3 ingredients, and the data of the card index, of one recipe page and of one ingredient page used by all 120 are read
- **THEN** each read makes at most 5 calls, counted on the D1 binding, and the card index has the 120 recipes

#### Scenario: Card and page agree
- **WHEN** the same recipe is read for the card index and for its page
- **THEN** its diet, allergens, course and tools are the same

## MODIFIED Requirements

### Requirement: Migrations are generated and applied
The system SHALL keep its schema in code and provide npm scripts to generate migration files from schema changes (`npm run db:generate`) and to apply pending migrations to the local D1 database (`npm run db:migrate`). Migration files SHALL be committed. If a migration fails, none of the pending ones SHALL be applied.

#### Scenario: Apply on a new database
- **WHEN** `npm run db:migrate` is run with `D1_STATE_PATH` pointing to a folder that does not exist
- **THEN** the command exits with code 0 and every committed migration is recorded as applied

#### Scenario: Apply is idempotent
- **WHEN** `npm run db:migrate` is run twice on the same database
- **THEN** both runs exit with code 0 and each migration is recorded exactly once

#### Scenario: Generate from a schema change
- **WHEN** a table is added to the schema and `npm run db:generate` is run
- **THEN** a new migration file appears in the migrations directory and applying it creates that table

#### Scenario: Failure applies nothing
- **WHEN** two migrations are pending and the second is not valid SQL
- **THEN** applying them fails, and neither the tables of the first nor its record exist

### Requirement: Migrations applied at start
`npm start` SHALL apply pending migrations before the server accepts requests, and SHALL NOT start the server if a migration fails.

#### Scenario: Start on a new database
- **WHEN** `npm start` is run with `D1_STATE_PATH` pointing to a folder that does not exist
- **THEN** once the server answers requests, `GET /schedario` answers HTTP 200

#### Scenario: Failing migration
- **WHEN** `npm start` is run on a database with no migration recorded and a table `recipe` already in it
- **THEN** the process exits with a non-zero code and no server is listening

## REMOVED Requirements

### Requirement: Server-side SQLite database file
**Reason**: The data is in D1 (ADR 0005).
**Migration**: See "Database in D1". `DATABASE_PATH` becomes `D1_STATE_PATH`, a folder. `data/recipes.db` is no longer read, and no command deletes it.
