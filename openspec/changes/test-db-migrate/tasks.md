## 1. Test

- [x] 1.1 In `src/lib/server/db/migrate.test.ts`, add a test that runs `node scripts/migrate.ts` with `DATABASE_PATH` pointing to a file in a missing directory of `tempDir()`, and asserts exit code 0, the file exists, and `sqlite_master` lists `recipe`, `ingredient` and `__drizzle_migrations`.
- [x] 1.2 In the same file, add assertions that `defaultDatabasePath()` is `data/recipes.db` with `DATABASE_PATH` unset (restore the variable afterwards) and that `git check-ignore data/recipes.db` succeeds.

## 2. Checks

- [x] 2.1 Run the local checks (lint, format, types, unit tests) and `openspec validate test-db-migrate --strict`.
