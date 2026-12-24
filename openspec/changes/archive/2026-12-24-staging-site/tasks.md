## 1. Database

- [x] 1.1 Add the reset (design 7) in `src/lib/server/db/`, with tests on a local database: scenarios "Reset", "Reset of an empty database"
- [x] 1.2 Add `scripts/update-staging-db.ts [--reset]` (design 6), with tests: "Without settings", "Same id", "New database", "Data kept across deploys", "Invalid data", run by no npm script

## 2. Worker and workflow

- [x] 2.1 Make `cloudflare.config.ts` follow `SITE_ENV` (design 4), with tests: "Staging configuration", "Production configuration"
- [x] 2.2 Add `.github/workflows/staging.yml` (design 1-5): the `branch` job, then `checks` (`needs: branch`), then `deploy` with settings check, install, build, publish dry run, database update (`--reset` only on `workflow_dispatch`), publish. Test it as `src/deploy.test.ts` does: scenarios of "Staging runs on develop", "Publish only when the checks pass", "Staging settings", "Only by hand", and `SITE_ENV` on the whole deploy job

## 3. Documentation

- [x] 3.1 Add "Staging site" to `docs/manual-steps.md`, after "Publishing online", with a test of "Complete list"
- [x] 3.2 Update `docs/conventions.md` ("Deploy", checks run on `develop`), `README.md`, `docs/content.md` (who loads the synthetic data online) and `docs/google-login.md` (second online redirect URI)
- [x] 3.3 Run the local checks
