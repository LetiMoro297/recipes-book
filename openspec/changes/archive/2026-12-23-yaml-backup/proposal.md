## Why

The database is the only source of truth and D1 Time Travel covers 7 days: older content has no copy (ADRs 0005, 0007). The local commands `site`, `content:add` and `start` are no longer needed.

## What Changes

- A GitHub Actions workflow exports the content to a `backup` branch of this repository, weekly and by hand: recipes (with the author's first name), ingredients, the four lists and the photos as `.webp` and `.jpg`, laid out as `content/`. One way; nothing about accounts.
- **BREAKING** `npm run site`, `npm run content:add` and `npm start` are removed, with the variables `HOST` and `PORT`.
- `npm run dev` becomes the only way to run the site locally and listens on port 3000, the address registered with Google.

## Out of scope

- Restoring or importing from the backup.
- `npm run content:import`, the Chef and the process documents (they go later).
- Backup of users, invites, sessions and the activity log.

## Dependencies

`cloud-deploy` (integrated).

## Capabilities

### New Capabilities
- `yaml-backup`: the weekly export of the content to the `backup` branch.

### Modified Capabilities
- `app-runtime`: site command removed; local run and production preview without `npm start`.
- `content-add-terminal`: removed (capability retired).
- `content-import`: the import at start belongs to `npm run dev`.
- `database`: migrations at start belong to `npm run dev`.
- `dev-environment`: no command opens a browser; README contents.
- `project-checks`: how the e2e server is started.
- `content-add-save`: restart scenario.
- `cloud-deploy`: the backup also reads the online database.

## Impact

- New: `.github/workflows/backup.yml`, a backup script and module.
- Removed: `scripts/site.ts`, `scripts/add-content.ts`, `src/lib/server/site-command.ts` and their tests.
- Changed: `package.json`, `vite.config.ts`, `playwright.config.ts`, `e2e/`, `README.md`, `docs/`.
- Uses the existing GitHub secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID`. No new dependency; no cost.
