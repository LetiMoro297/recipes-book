## 1. Configuration

- [x] 1.1 Database id from `D1_DATABASE_ID`, placeholder when unset; `cloudflare.config.ts` sets `workersDev: true`, `previewUrls: false` and observability (design 4, 7). Unit tests for the id and the addresses.
- [x] 1.2 Add dev dependency `cf`. After `npm run build`, run `npx cf deploy --prebuilt --dry-run` with no token, telemetry off and its settings under `.cache/`: it must succeed. Check nothing is written outside the repository (e.g. `HOME` pointed at an empty folder in `$TMPDIR`). Confirm from `npx cf deploy --help` the flags `--secrets-file` and `--no-provision`; if the dry run fails or a flag differs, stop and report.

## 2. Online database

- [x] 2.1 Database update steps (migrations, then first load; fail on content errors) taking a database as parameter. Unit tests on a local D1: empty, second run, content added since, invalid content, failing migration.
- [x] 2.2 Script that checks the three settings, opens the remote database (design 3) and runs 2.1; no npm script; `openLocalDb` stays local. Test: without settings it exits non-zero and creates nothing.

## 3. Workflow

- [x] 3.1 `.github/workflows/deploy.yml` (design 2, 5, 6, 8; spec "Deploy order", "Deploy settings"). Tests like `src/ci.test.ts`: trigger, permissions, concurrency, step order, secrets file, `--no-provision`, and the settings check run with missing and complete values.

## 4. Documentation

- [ ] 4.1 `docs/manual-steps.md`, section "Publishing online", simple and in order, button names checked against current documentation:
  1. Cloudflare account: free plan, verify the email, turn on two-step verification; if a payment card is asked, stop and do not add it.
  2. `workers.dev` subdomain (visible in the site's address).
  3. D1 database `recipes-book` from the dashboard, Europe; copy its id.
  4. Copy the account id.
  5. API token: template "Edit Cloudflare Workers" plus Account → D1 → Edit, that account only; shown once.
  6. Google client: add `https://recipes-book.<subdomain>.workers.dev/accesso/google`.
  7. The six GitHub repository secrets, before the first merge.
  8. Merge to `master`, follow the "Deploy" run; after fixing a setting, "Re-run jobs".
  9. Sign in as owner; check lists, photos, an invite from a second account, a phone.
  10. Limits: add a long test recipe (30 ingredient lines, 2 of them new ingredients, 10 long steps, photos for all three); it saves and opens; read the request's CPU time in the Worker's logs or metrics (under 10 ms, no error 1102); if not, report it.
  11. Remove the test recipe and ingredients in the D1 console, with the exact SQL (recipe first), checked on a local database.
- [ ] 4.2 README (description, stack, documentation list: the site is published from `master`, local run unchanged), `docs/google-login.md` (online redirect address, secrets online) and `docs/conventions.md` (deploy workflow; migrations must not rebuild a table other tables reference, as D1 ignores `PRAGMA foreign_keys=OFF`). Link, do not repeat.
- [ ] 4.3 Run the local checks and `openspec validate cloud-deploy --strict`.
