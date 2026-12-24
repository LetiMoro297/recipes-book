## Why

Work integrated into `develop` can only be tried on the developer's computer: the first time it runs online is in production. A staging site shows it online first, with invented data.

## What Changes

- A new workflow, on every push to `develop`, runs the project checks and, only if all pass, publishes a second Worker, `recipes-book-staging`, with its own D1 database.
- That database receives the migrations and, only while it has no content, the synthetic data of `tests/fixtures/content/`. Data stays across deploys.
- Running the same workflow by hand on GitHub also resets that database: everything is deleted, then migrated and loaded again.
- The publishing guide gets the human's steps: database, GitHub secret, Google redirect URI, first run, reset.

## Capabilities

### New Capabilities
- `staging-site`: how the staging site is checked, published, filled and reset, and how it is kept apart from production.

### Modified Capabilities

None. Production (`cloud-deploy`), the PR checks (`ci-checks`) and the backup (`yaml-backup`) behave as before.

## Dependencies

`synthetic-content` (already integrated).

## Out of scope

- PRs or new branches for staging.
- Backup of the staging database.
- Browser tests (`browser-e2e`).
- Any change to the production deploy, CI or backup workflows.
- A separate Cloudflare account, API token or Google client.
- Release tags for staging.

## Impact

- New: `.github/workflows/staging.yml`, a script that updates the staging database, their tests.
- Changed: `cloudflare.config.ts` (name of the Worker and database), `README.md`, `docs/manual-steps.md`, `docs/conventions.md`, `docs/content.md`, `docs/google-login.md`.
- No new runtime dependency.
- Human: one D1 database, one GitHub secret, one Google redirect URI.
