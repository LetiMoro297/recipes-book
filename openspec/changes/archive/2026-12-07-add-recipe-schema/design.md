## Context

The database foundation exists (`database` spec): `createDb(path)` opens SQLite with `foreign_keys=ON`, `runMigrations(db)` applies `drizzle/`, and the only migration (`0000_init.sql`) is an empty `SELECT 1;`. `src/lib/server/db/schema.ts` is empty. Recipes and ingredients will come from YAML files in git, imported by `add-content-import` (which depends on this change); the database is rebuilt from those files and never edited by hand, so the import is the only writer and is also the place for the checks SQLite cannot do simply. Content (names, texts) is Italian; codes fixed by the code are English. Motivation and scope: `proposal.md`; behaviour: `specs/recipe-schema/spec.md`.

## Goals / Non-Goals

**Goals:**
- A schema the import can fill and the UI can read without further migrations for the agreed scope.
- Invalid data that SQLite can reject simply is rejected by the database, so a bug in the import cannot store it.

**Non-Goals:**
- Validation the import does (see `proposal.md`, Out of scope).
- Query helpers, repositories, seed data, indexes beyond what constraints need.

## Decisions

### D1. Tables, names and columns

Singular snake_case table and column names, no plurals; Drizzle TypeScript keys are the camelCase of the column. The tables and columns are those of `specs/recipe-schema/spec.md`. Every `id` is a text primary key (a slug, the YAML file name); the database does not validate its format. Why text slugs and not integers: the YAML file name is already the stable identity, so the import upserts and references by it, and rebuilding the database never renumbers anything.

The schema stays in `src/lib/server/db/schema.ts` (the path of `drizzle.config.ts` and of `index.ts`); the implementation may split it in several files re-exported from there.

### D2. Child tables for lists, not JSON columns

Months, origins, allergens, tools, ingredient lines and steps are rows in child tables with a foreign key to their parent. Why: the references (ingredient, unit, tool) need real foreign keys, and "recipes using this ingredient", "ingredients in season in month M" or "without allergen X" become plain queries. JSON columns would give none of that. Rejected: a join table `recipe_ingredient` with a surrogate id (the composite key below is enough).

### D3. Order: an explicit `position`

Ordered children carry `position` (integer >= 0) and use `(parent id, position)` as primary key: order is stored, not implied by insertion order, and two rows cannot share a place. Gaps are allowed (the database does not require 0, 1, 2, ...; the import writes them consecutively). Months and allergens are sets, so their key is `(ingredient id, value)` and they have no `position`. `ingredient_category.position` and `course.position` are display order only and are not unique: ties and gaps are harmless there.

### D4. Seasonality: no rows means all year

An ingredient available all year has no `ingredient_month` row, instead of twelve. Why: it matches how the YAML is written (months omitted) and an "all year" ingredient cannot go out of sync with a list of twelve months. Consequence for readers: "in season in month M" is "has no month row, or has a row for M"; the implementation of that query belongs to the feature that needs it.

### D5. Constraints in the database

- **Enums** (`cost`, `diet`, allergen): a `CHECK (col IN (...))` plus the TypeScript `enum` option of the Drizzle column for types. The allowed values are `as const` arrays in one shared module outside `server/` (for example `src/lib/content-codes.ts`), so the CHECK, the types, and later the import and the UI read the same list. The module holds `cost` (`low`, `medium`, `high`), `diet` (`vegan`, `vegetarian`, `none`) and the 14 EU allergens (`gluten`, `crustaceans`, `eggs`, `fish`, `peanuts`, `soy`, `milk`, `nuts`, `celery`, `mustard`, `sesame`, `sulphites`, `lupin`, `molluscs`).
- **Integers and ranges**: SQLite column types are only affinities (a `2.5` or `'abc'` is stored in an `INTEGER` column as is), and text compares greater than any number. So integer columns with a range (`servings`, `prep_minutes`, `cook_minutes`, `difficulty`, `month`, `position`) check `typeof(col) = 'integer'` together with the range, and `quantity` checks `typeof(col) IN ('integer','real')` and `> 0`. A `NULL` passes a `CHECK` that evaluates to NULL, so optional columns (`cook_minutes`, `quantity`) stay optional without special cases.
- **Quantity** is stored as a number (REAL): `0.5`, `1.25`. Rejected: fractions as text and integer thousandths (more machinery than recipes need).
- **Unit needs a quantity**: `CHECK (unit_id IS NULL OR quantity IS NOT NULL)` on `recipe_ingredient`.
- **Country**: `CHECK (country GLOB '[A-Z][A-Z]')` enforces the shape of an ISO 3166-1 alpha-2 code only; that it is a real country is the import's check (no country list in the database).
- **Blank step**: `CHECK (length(trim(text)) > 0)` on `recipe_step`. Names and descriptions are not checked for emptiness (the import validates them).
- **Required columns**: `NOT NULL` as listed in the spec.

### D6. Unique names, ignoring case

Unique index on `lower(name)` for `ingredient` and each of the four list tables. SQLite's `lower()` (and `COLLATE NOCASE`) folds ASCII letters only, so `Uova`/`uova` collide but `Èrbe`/`èrbe` do not: accepted limitation, because the purpose is catching accidental duplicates in files the human writes, not exact Unicode equivalence. If Drizzle Kit cannot generate an expression index, a `COLLATE NOCASE` column with a plain unique index behaves identically for this purpose and is an acceptable substitute. Recipe `title` has no constraint: two recipes may share a title.

Also unique: `(recipe_id, tool_id)` in `recipe_tool`, `(ingredient_id, country)` in `ingredient_origin` (a repeated tool or country is a content mistake with no meaning). The same ingredient MAY repeat in `recipe_ingredient` (for example "the ingredient for the dough" and "for the sauce"), so there is no such constraint there.

### D7. Delete behaviour

Children reference their parent with `ON DELETE CASCADE` (`ingredient_month`, `ingredient_origin`, `ingredient_allergen`, `recipe_tool`, `recipe_ingredient`, `recipe_step`). References to shared rows use `ON DELETE RESTRICT` (`ingredient.category_id`, `recipe.course_id`, `recipe_tool.tool_id`, `recipe_ingredient.ingredient_id`, `recipe_ingredient.unit_id`): a row in use cannot be deleted, so the data never points to something missing. The order "delete the recipe, then its ingredient" works because the recipe's lines go with the recipe.

The database always has `foreign_keys=ON` when opened by `createDb`; the tests use `createDb` so they exercise exactly what the app uses.

### D8. Migration

`npm run db:generate` creates `drizzle/0001_*.sql` and its snapshot from the new schema; the generated SQL is committed as produced (apart from a descriptive migration name). `0000_init.sql` is applied in existing databases and is never edited. `migrate.test.ts` hardcodes "one migration applied"; it is changed to compare with the number of entries in `drizzle/meta/_journal.json`, so the next migration does not break it again.

### D9. Tests

`src/lib/server/db/schema.test.ts` migrates a new temporary database with the committed `drizzle/` folder (`createDb` + `runMigrations`, as the app does) and then drives it with plain SQL through `db.$client`, so the tests check the constraints of the database, not Drizzle's types. Each scenario of the spec maps to a test. A test copies `drizzle/` to a temporary directory and runs `drizzle-kit generate` against it, as `migrate.test.ts` already does, and checks that no new migration appears (schema and migration agree). A small unit test checks that the allergen list has the 14 codes of the spec.

### D10. Dependencies

None: Drizzle ORM, Drizzle Kit and `better-sqlite3` are already installed.

## Assumptions

- `position` of ordered children is 0-based by convention; the database only requires >= 0 and unique per parent.
- A repeated tool in a recipe and a repeated country for an ingredient are rejected (D6); the agreed scope did not say, they are meaningless duplicates.
- A step may not be empty or blank; names, titles and descriptions may (import validates).

## Risks / Trade-offs

- [Case-insensitive uniqueness is ASCII-only] → accepted, see D6; the import may also normalise names.
- [`CHECK` clauses are baked into the table definitions: changing an enum later needs a SQLite table rebuild] → Drizzle Kit generates it; the database is rebuilt from the YAML files anyway, so a migration can be simple.
- [Seasonality "no rows = all year" is easy to misread] → stated in the spec and D4; the feature that queries seasonality must cover it with a test.
- [This is the first real migration] → `0000` stays untouched; the generated `0001` must apply on top of it in the existing migration tests.
