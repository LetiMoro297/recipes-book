# Proposal

## Why

The site is going to be shared with friends and family on Cloudflare, at zero cost ([ADR 0004](../../../docs/adr/0004-shared-website-on-cloudflare-at-zero-cost.md)). Today it needs a Node server, a SQLite file and YAML files on the owner's computer: none of them exists on Workers. This change moves the runtime and the data source; the later changes build on it.

## What Changes

- **BREAKING** The site is built for Cloudflare Workers and runs locally in the Workers runtime, on the owner's computer only. Nothing is published.
- **BREAKING** Every page reads from D1, emulated locally, the single source of truth ([ADR 0005](../../../docs/adr/0005-database-as-single-source-of-truth.md)). `DATABASE_PATH` gives way to `D1_STATE_PATH`; `ORIGIN` and `BODY_SIZE_LIMIT` disappear.
- The YAML content is loaded into D1 once, all or nothing. A database that holds content is never touched again by the load.
- **BREAKING** Adding is suspended until `cloud-add`: the pages of "Aggiungi" stay, say so, and save nothing; `npm run content:add` only prints that it is suspended. The code that wrote YAML and photo files is removed.
- **BREAKING** The photo inbox and the shrinking at import are removed: all the photos are already in their final form.
- Photos are served from the build at the same addresses, until `d1-photos`.
- A page makes a fixed number of database calls, within D1's free limits.
- The files written by Cloudflare's tools stay inside the repository; their telemetry is off.

## Out of scope

Photos in D1 (`d1-photos`), login and roles, adding from the site (`cloud-add`), the Cloudflare account, the online database and the deploy (`cloud-deploy`), backups and the removal of the old commands (`yaml-backup`), the Chef's document (a process document).

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `app-runtime`: Workers runtime instead of a Node server; no request size setting.
- `database`: D1 instead of a SQLite file; bounded number of calls per page.
- `content-import`: loaded once; no photo shrinking and no inbox.
- `content-files`: no photo inbox; the photos folder holds final photos only.
- `content-add-save`: replaced by "nothing is saved".
- `content-add-terminal`: replaced by the refusal of the command.
- `site-add-wizard`: saving suspended, with a notice on the choice page.
- `site-photos`: photos come from the build.
- `dev-environment`: Cloudflare tools write inside the repository.
- `project-checks`, `ci-checks`: throw-away D1 state instead of a database file.

## Impact

- Code: `src/lib/server/` (database, catalogue, load, photos), every server route, `scripts/`, the unit and e2e test helpers, `package.json`, `vite.config.ts`, CI.
- Dependencies: `@sveltejs/adapter-cloudflare`, `wrangler`, `@cloudflare/config` and `@cloudflare/workers-types` in; `@sveltejs/adapter-node`, `better-sqlite3` and `@types/better-sqlite3` out.
- Local data: `data/recipes.db` is no longer used. The human may delete it; no command does.
- Docs: `README.md`, `docs/content.md`, `docs/conventions.md`, `docs/manual-steps.md`, ADR 0001 and 0002 superseded by 0004 and 0005.
