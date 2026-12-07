## Why

The app has a database foundation but no tables. Recipes and ingredients will be written as YAML files in git and imported into SQLite by a later change (`add-content-import`); the database is rebuilt from those files and never edited by hand. That import, and every feature after it, needs the tables first. This change adds only the schema, its constraints and its migration, so the data model is reviewed on its own.

## What Changes

- Drizzle schema and one generated migration for:
  - four extensible lists: `ingredient_category`, `course`, `tool`, `unit`;
  - `ingredient` with its seasonality months, origin countries and allergens;
  - `recipe` with its ordered tools, ordered ingredient lines and ordered steps.
- Constraints enforced by the database where SQLite does it simply: `NOT NULL`, `CHECK` on enums and ranges, foreign keys, case-insensitive unique names, delete behaviour (children cascade, referenced rows are protected).
- Shared code constants for the fixed lists (ingredient cost, diet, the 14 EU allergens), usable later by the import and the UI.
- Tests on a migrated database (every constraint, every delete behaviour).
- The `database` spec stops saying "no domain tables yet".

## Capabilities

### New Capabilities

- `recipe-schema`: the domain tables of recipes, ingredients and their lists, and the constraints the database enforces on them.

### Modified Capabilities

- `database`: the migration requirement no longer says the repository has no domain tables; the migration history now has a second migration with the domain tables.

## Impact

- New: `src/lib/` module with the fixed code lists, `drizzle/0001_*.sql` and its `drizzle/meta/` snapshot, schema tests.
- Modified: `src/lib/server/db/schema.ts`, `src/lib/server/db/migrate.test.ts` (migration count), `openspec/specs/database/spec.md` (Purpose sentence, see task 4.1).
- New runtime dependencies: none.
- Dependencies on other changes: none. `add-content-import` depends on this one.

## Out of scope

- YAML file format, templates, starter content of the lists, the import, photo files.
- Any UI, route or API.
- Checks the database cannot do simply, left to the import: "at least one ingredient line and one step per recipe", the format of every `id` (a slug equal to the YAML file name), that a `photo` file exists, that a country code is a real ISO 3166-1 country, a non-empty text for names and descriptions.
- Ingredient groups in a recipe, nutritional values, translations.
