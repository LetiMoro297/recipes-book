## Decisions

- **Run the real script.** The test runs `node scripts/migrate.ts` as a child process from the repository root, with `DATABASE_PATH` set to a file in a not-yet-existing directory under `tempDir()` (`src/lib/server/db/temp-dir.ts`, inside the git-ignored `.cache/`). This exercises exactly what `npm run db:migrate` does, without touching `data/recipes.db`. The script resolves `drizzle/` against the working directory, so the root is the working directory.
- **Why not the real default path.** Running with `DATABASE_PATH` unset would create or modify the developer's `data/recipes.db`. The default is covered by two cheap assertions instead: `defaultDatabasePath()` returns `data/recipes.db` when `DATABASE_PATH` is unset, and `git check-ignore data/recipes.db` succeeds (the file is git-ignored).
- **Tables asserted.** After the run, the file exists and `sqlite_master` lists the domain tables, at least `recipe`, `ingredient` and `__drizzle_migrations`. The test opens the file read-only and closes it.
- **Existing tests stay.** The in-process tests of `runMigrations` already cover idempotence and generation; this test only adds the script-level run.
- No new dependency.
