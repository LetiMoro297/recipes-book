## ADDED Requirements

### Requirement: Group column
The tables `recipe_ingredient` and `recipe_step` SHALL have an optional text column `group_name`: null means no group; when set it is not empty (not only spaces). The database SHALL NOT require all the rows of a recipe to have a group or none (the import checks it). The column is added by a generated, committed migration; existing rows get null.

#### Scenario: Line and step with a group
- **WHEN** an ingredient line and a step are inserted with `group_name` `Impasto`
- **THEN** both inserts succeed and reading them returns `Impasto`

#### Scenario: No group
- **WHEN** an ingredient line and a step are inserted without `group_name`
- **THEN** both inserts succeed and their `group_name` is null

#### Scenario: Empty group
- **WHEN** an ingredient line or a step is inserted with `group_name` `` (empty) or `   ` (only spaces)
- **THEN** the insert is rejected

#### Scenario: Mixed rows
- **WHEN** two steps of one recipe are inserted, one with `group_name` `Cottura` and one without
- **THEN** both inserts succeed

#### Scenario: Migrated database
- **WHEN** the migrations are applied to a new database, and to a database migrated before this change that holds ingredient lines and steps
- **THEN** `recipe_ingredient` and `recipe_step` have the column `group_name`, and the existing rows have it null

#### Scenario: Schema and migration agree
- **WHEN** `npm run db:generate` is run after the migration is committed
- **THEN** it reports no schema change and creates no file
