## Context

`deploy.yml` publishes production from `master`; the Worker name and the database name are fixed in `cloudflare.config.ts`, the database id comes from `D1_DATABASE_ID`. `scripts/update-online-db.ts` only migrates. `importContent` already loads a content folder into a database only when it has no content. `ci.yml` checks only PRs to `master`. See proposal.md for motivation.

## Goals / Non-Goals

**Goals:** staging reuses the production mechanisms; no mistake in a setting can reach production data.

**Non-Goals:** refactoring the production or CI workflows.

## Decisions

1. **One new workflow, `staging.yml`**, with a `branch` job (design 3), a `checks` job that `needs` it and a `deploy` job that `needs` `checks`. The check steps are copied from `ci.yml`; a test compares them with the conventions table. Alternative: make `ci.yml` reusable (`workflow_call`), but it would change its spec, and its commitlint job needs a PR. "The checks" are the project checks only: OpenSpec validation, commitlint and audit stay on the PR.
2. **A manual run is the reset**, in the same workflow (`workflow_dispatch`, no inputs). Data, schema and published code then always come from the same commit and pass the same checks, and both share one concurrency group. "Re-run jobs" of a push run does not reset. Alternative: a separate reset workflow, which could migrate the database ahead of the published code.
3. **The branch is checked by a job of its own, `branch`**: GitHub lets a manual run pick any branch. `checks` has `needs: branch`, so a failed branch check skips it and `deploy`. Alternative: a first step of `checks`, but its `!cancelled()` check steps would still run after the failure.
4. **`SITE_ENV=staging`** makes `cloudflare.config.ts` add `-staging` to the Worker and database names. It is set as `env` of the whole `deploy` job, because the names are written into the build: a step without it could publish over production. The `checks` job does not set it. The database id keeps coming from `D1_DATABASE_ID`, set in the steps from the secret `STAGING_D1_DATABASE_ID`.
5. **Shared token, account, Google client and owner**; only the database id is new. The Google client just gets a second online redirect URI: the site builds it from the address it is served on.
6. **A separate script, `scripts/update-staging-db.ts [--reset]`**, not an option of the production one, which stays unable to load or delete. It needs `D1_DATABASE_ID` (staging) and `PRODUCTION_D1_DATABASE_ID`, and refuses equal ids. The workflow checks the same, so a wrong secret stops before the build. It loads through `importContent` with the default paths and reports with `reportImport`, so an error exits non-zero.
7. **The reset drops every table** (the migration record too, not the `sqlite_`/`_cf_` internal ones), then migrates and loads. This also recovers a schema left incompatible by a rewritten migration. D1 enforces foreign keys, so tables are dropped with referring tables first or with the checks deferred; the local D1 test decides. The logic lives in `src/lib/server/db/`, tested on a local database. Alternatives: deleting rows (keeps a broken schema); recreating the database (new id, so a secret to change each time).

## Risks / Trade-offs

- [The manual run appears on GitHub only once the workflow file is on the default branch] → the reset is usable after the next release to `master`; said in the guide.
- [The first load goes through a remote binding, never tried online with photos] → one atomic batch: a failure writes nothing and stops the run; then a fix.
- [A newer push replaces a reset still waiting in the queue] → run it again.
- [Staging is reachable from the internet] → same closed access as production, invented data only.
- [Both sites share the free plan's daily limits] → negligible at this use.

## Migration Plan

The human creates the database and secret and adds the redirect URI before pushing `develop`; until then the run fails at the settings check, publishing nothing. Removal: delete the workflow, the Worker and the database.
