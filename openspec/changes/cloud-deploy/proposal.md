## Why

The site runs only on the owner's computer. It is now closed behind accounts, so it can go online for the invited people, at no cost ([ADR 0004](../../../docs/adr/0004-shared-website-on-cloudflare-at-zero-cost.md)).

## What Changes

- A GitHub Actions workflow publishes the site on every push to `master`: build, deploy check, database migrations, first load of the content, deploy to a free `workers.dev` address.
- The first deploy loads `content/` (recipes, ingredients, lists, photos) into the empty online database; later deploys leave the content alone ([ADR 0005](../../../docs/adr/0005-database-as-single-source-of-truth.md)).
- The real database id and the site's secrets come from GitHub secrets; nothing secret or account-specific is committed.
- Deploy tool: Cloudflare's `cf` CLI, not `wrangler deploy` as the roadmap says: the build output of this project is the one `cf` publishes (design, decision 1).
- `docs/manual-steps.md` lists, in order, what only the human can do, including the check of the free-plan limits once online.

## Capabilities

### New Capabilities

- `cloud-deploy`: how the site gets online and what the first deploy puts there.

### Modified Capabilities

None. No npm script publishes or needs a Cloudflare account (`app-runtime` unchanged).

## Impact

- New: `.github/workflows/deploy.yml`, a script that updates the online database, dev dependency `cf`.
- Changed: `cloudflare.config.ts`, the database id module, README, `docs/google-login.md`, `docs/manual-steps.md`, `docs/conventions.md`.
- Needs a Cloudflare account, an API token and GitHub secrets, all made by the human.

## Dependencies

`recipe-origin` (integrated) and the earlier cloud changes.

## Out of scope

YAML backup and removal of the local commands (`yaml-backup`); custom domain; preview or staging environments; making the repository public or protecting `master`; editing or deleting content from the site; automatic rollback; changes to `ci.yml`; changes to the app's pages.
