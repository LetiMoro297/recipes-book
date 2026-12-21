## Decisions

- **Separate job `content`, not a step of `checks`**: the `ci-checks` spec fixes `checks` to one step per "Project checks" table command. The content check is not in that table (it needs a database, it is not a code check), and a job runs in parallel with the others.
- **Temporary database**: `DATABASE_PATH: ${{ runner.temp }}/content.db` set in `env:` of each of the two steps (the `runner` context is not available at job level). The default `data/recipes.db` is not used, so the workspace stays clean. The runner is discarded after the run: no cleanup step.
- **Two steps, `db:migrate` then `content:import`**: the import needs the schema; separate steps tell in the log which one failed. `content:import` already exits non-zero on invalid content (`scripts/import-content.ts`), so no wrapper is needed.
- **No new dependency, no secret, no new action.**
