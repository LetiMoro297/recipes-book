## 1. Fixed code lists

- [x] 1.1 Add the shared module (outside `server/`, e.g. `src/lib/content-codes.ts`) with the `as const` lists of `cost`, `diet` and the 14 allergens (design D5), their derived types, and a unit test next to it (exact values, 14 distinct allergens)

## 2. Schema and migration

- [x] 2.1 Add the four list tables (`ingredient_category`, `course`, `tool`, `unit`) to `src/lib/server/db/schema.ts` with the case-insensitive unique name (design D6)
- [x] 2.2 Add `ingredient`, `ingredient_month`, `ingredient_origin` and `ingredient_allergen` with their checks, keys and delete actions (design D3, D5, D7)
- [x] 2.3 Add `recipe`, `recipe_tool`, `recipe_ingredient` and `recipe_step` with their checks, keys and delete actions (design D3, D5, D7)
- [x] 2.4 Run `npm run db:generate` to create `drizzle/0001_*.sql` and its snapshot; check the SQL has the `CHECK`s, unique indexes and `ON DELETE` actions of the design; commit it as generated, leave `0000_init.sql` untouched
- [x] 2.5 Change `migrate.test.ts` to compare the applied migrations with the entries of `drizzle/meta/_journal.json` instead of the literal `1` (design D8)

## 3. Tests on the migrated database

All in `src/lib/server/db/schema.test.ts`, on a temporary database migrated with the committed `drizzle/` (design D9). Each spec scenario is one test or one case of a table-driven test.

- [x] 3.1 Test helper: migrated temporary database, and minimal seed rows (a category, a course, a unit, a tool, an ingredient, a recipe) reused by the tests
- [x] 3.2 Lists and unique names: insert, missing columns, duplicate id, same name in another case (ingredient and the four lists), same name in different tables, same recipe title allowed
- [x] 3.3 Ingredient: minimal row, invalid `cost`/`diet`, missing required columns, unknown category
- [x] 3.4 Months, origins, allergens: valid and invalid values, duplicates, no months allowed, origin order, unknown ingredient
- [x] 3.5 Recipe: minimal row, boundary values, out-of-range and non-integer values, missing required columns, unknown course
- [x] 3.6 Tools, ingredient lines and steps: the three kinds of line, decimal quantity, invalid quantity, unit without quantity, same ingredient twice, unknown references, order, duplicate and negative position, empty and blank step, duplicate tool, unknown recipe, recipe without lines or steps
- [x] 3.7 Deletion: recipe cascade, ingredient cascade, ingredient in use, each list entry in use and not in use, delete in two steps
- [x] 3.8 Migrated database has the twelve tables and `PRAGMA foreign_key_check` is empty; schema and migration agree (copy `drizzle/` to a temporary directory, run `drizzle-kit generate` against it, no new file)

## 4. Documentation and final checks

- [x] 4.1 In `openspec/specs/database/spec.md` replace the Purpose sentence "No domain tables exist yet." (a change delta cannot edit the Purpose) with a pointer to `recipe-schema`; check nothing else in `README.md`, `docs/` or the specs still says there are no domain tables
- [ ] 4.2 Run every project check from `README.md` (lint, format check, type check, unit and e2e tests) and `npm run db:migrate` on a new `DATABASE_PATH`; check `git status` is clean afterwards
