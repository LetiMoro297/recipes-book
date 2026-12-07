# Evaluation: add-recipe-schema

## Iteration 1 — 2026-12-07 — PASS

### Alignment
- The proposal, design, delta specs and tasks agree with each other. The tables, constraints and delete actions in `design.md` (D1–D8) match `specs/recipe-schema/spec.md`.
- No delta duplicates or contradicts an existing requirement. The `database` delta MODIFIES "Migrations are generated and applied" and drops the "no domain tables yet" sentence. The old sentence stays in `openspec/specs/database/spec.md:26` until the change is archived, which is expected.
- Task 4.1 changed the Purpose sentence (`openspec/specs/database/spec.md:4`). A grep of `README.md`, `docs/` and the specs finds no other "no domain tables" statement.
- No ADR conflict. `docs/adr/0001` (personal, single-user app) is unaffected.

### Checks run
| Command | Result |
|---|---|
| `openspec validate add-recipe-schema --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 5 files, 51 tests pass |
| `npm run test:e2e` | 10/10 pass |
| `DATABASE_PATH=<new> npm run db:migrate`, twice | both exit 0; 2 rows in `__drizzle_migrations`; `PRAGMA foreign_key_check` empty |
| Manual probe: inserting month `1.0` and `'2'` | both stored as `integer`, as expected |
| `git diff <base>...HEAD -- drizzle/0000_init.sql` | empty, so `0000` is untouched |
| `git status --porcelain` | clean |

### Completeness
Tasks: 16/16, and each one is visible in the diff. Requirements: 8/8 (extensible lists, unique names, ingredients, seasonality/origin/allergens, recipes, recipe tools/lines/steps, deletion, migration).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Extensible lists | Insert, missing column, duplicate id | yes | `schema.ts:28-57`; `schema.test.ts` "lists" |
| Unique names | Same name in another case, a list, other tables, same recipe title | yes | `uniqueName` on `lower(name)` (`schema.ts:18`, SQL index lines); "unique names" |
| Ingredients | Minimal, invalid cost/diet, missing column, unknown category | yes | `ingredient_*_check`, FK; "ingredient" |
| Seasonality, origin, allergens | All 10 scenarios | yes | `schema.ts:95-137`; "months, origins and allergens" |
| Recipes | Minimal, boundaries, out-of-range, non-integer, missing column, unknown course | yes | `recipe_*_check` (`schema.ts:158-168`); "recipe" |
| Tools, lines, steps | All 12 scenarios | yes | `schema.ts:170-232`; "recipe tools, ingredient lines and steps" |
| Deletion | All 6 scenarios | yes | `ON DELETE cascade/restrict` in the SQL; "deletion" |
| Schema ships as a migration | Migrated database, schema and migration agree | yes | "migration" tests; `drizzle-kit generate` makes no new file |

### Quality
- The code follows `design.md`: text slug ids, child tables, an explicit `position`, `typeof` checks, a `lower()` unique index (no `COLLATE NOCASE` fallback was needed), and a shared `content-codes.ts` outside `server/`.
- `0001_add_recipe_schema.sql` is the generated output, and `0000_init.sql` is untouched.
- `migrate.test.ts` now compares against the journal entry count instead of a literal `1`, as D8 says.
- No new runtime dependencies and no changes outside the scope. The helpers in the test file are compact and not duplicated.

### Blocking findings
None.

### Non-blocking notes
1. `schema.test.ts` asserts rejection with a bare `toThrow()`, so a test could pass because of a different constraint than the one it targets. Each case is distinct enough, and the SQL was checked by hand, so this is only a robustness remark.
2. Case-insensitive uniqueness is ASCII-only. This is documented in D6 and accepted.
