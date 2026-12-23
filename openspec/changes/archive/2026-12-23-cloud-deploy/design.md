## Context

The build (`adapter-cloudflare` 10, `cloudflare.config.ts`) writes Cloudflare's Build Output under `.cloudflare/output/`. Migrations are applied by Drizzle's D1 migrator and the first load by `importContent`, both from Node on a D1 binding (`scripts/import-content.ts`). `databaseId` is a placeholder. CI already checks every PR to `master`. Agents cannot log in to Cloudflare: the first real deploy is the first end-to-end test.

Documentation read on 2026-12-23: [cf in CI](https://developers.cloudflare.com/cf/ci/), [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [remote bindings](https://developers.cloudflare.com/workers/development-testing/), [D1 foreign keys](https://developers.cloudflare.com/d1/sql-api/foreign-keys/).

## Goals / Non-Goals

**Goals:** one workflow from merge to online site; nothing to type on the human's computer; one place (GitHub secrets) for every value.

**Non-Goals:** staging, rollback, running tests again (the PR's CI did).

## Decisions

1. **`cf deploy --prebuilt`, not `wrangler deploy`.** Wrangler reads `cloudflare.config.ts` only behind hidden experimental flags (4.177: `--experimental-new-config`); `cf` (1.x) is Cloudflare's tool for this config and Build Output. The alternative, a second `wrangler.jsonc` pointing into the build output, duplicates the configuration. New dev dependency `cf`: publishes the build; nothing installed can do it without experimental flags. `npm run build` stays the build. If `cf` rejects the adapter's output, stop and report.
2. **Deploy check** `cf deploy --prebuilt --dry-run`, needing no token, before the database is touched.
3. **Migrations and first load: one Node script, the existing code on a remote D1 binding** (`getPlatformProxy` with the binding marked `remote: true` and remote bindings on). Same migrator, tracking table (`__drizzle_migrations`), importer and atomic batches as locally. Alternatives: `cf d1 migrations apply` expects another tracking table and does not load content; `d1 execute` of a SQL file fails on photos (100 KB per statement); the D1 REST API needs its own driver.
   - The script is separate from `import-content.ts` and `openLocalDb` keeps remote bindings off: no environment variable can point a local command at the online database. It is not an npm script.
   - The steps it runs take a database as parameter, so tests use a local one.
4. **Database id from `D1_DATABASE_ID`**, placeholder when unset (the local file name stays the same). Not secret, but kept with the other values; the human edits no file.
5. **Secrets by `--secrets-file`**: written from the environment to `$RUNNER_TEMP`, in the same deploy. Alternative: typing them in the Cloudflare dashboard after the first deploy, a second place and a first deploy that does not work.
6. **`--no-provision`**: a wrong or missing database id must fail, not create a new empty database.
7. **`workersDev: true`, `previewUrls: false`** explicit in `cloudflare.config.ts`. Enable Workers observability (logs) if the free plan's default config allows it, to read CPU time per request.
8. **Workflow** `deploy.yml`, separate from `ci.yml`: `push` to `master`, concurrency `deploy` without cancel, `contents: read`, Node from `.nvmrc`, `CF_SEND_TELEMETRY=false`. No `workflow_dispatch`: GitHub's "Re-run jobs" covers a retry.
9. **Limits.** The D1 documentation confirms a `batch()` counts as one of the 50 queries per request, and a save makes a few calls (session, reads, one batch). Only CPU time (10 ms; waiting on D1 excluded) needs measuring online: a manual step.

## Risks / Trade-offs

- [The pipeline cannot be run before the merge] → dry run locally and in the workflow; unit tests for the database steps; each step fails before the next.
- [Remote bindings go through a temporary Cloudflare Worker: the first load with photos might exceed its limits] → the batch is atomic, so a failure writes nothing and the deploy stops; then a fix change (D1 REST API).
- [`cf` writes settings outside the repository on the human's computer] → locally it is run only for the dry run, with its settings folder inside `.cache/` and telemetry off; the Generator checks nothing is written elsewhere.
- [A save over 10 ms of CPU fails, writing nothing] → measured by the human; a fix change if so.
- [On D1, `PRAGMA foreign_keys=OFF` is ignored: a future migration that rebuilds `recipe` or `ingredient` could delete or refuse their child rows] → a rule in `docs/conventions.md`. The committed migrations run on an empty database online.
- [A bad migration damages data] → D1 Time Travel, 7 days; the backup is `yaml-backup`.
- [The deploy runs without required checks on a private free repository] → the human merges only when CI is green.
