# cloud-deploy Specification

## Purpose

Defines how the recipes book gets online on Cloudflare's free plan, from a merge into `master`, and what the online database receives.
## Requirements
### Requirement: Deploy on master
A GitHub Actions workflow SHALL publish the site on every push to `master` and on no other event. Runs SHALL NOT overlap, and a running one SHALL NOT be cancelled. The workflow SHALL have read-only access to the repository.

#### Scenario: Trigger
- **WHEN** the workflow file is read
- **THEN** its only trigger is a push to `master`, its permissions are `contents: read`, and it has a concurrency group with `cancel-in-progress: false`

### Requirement: Deploy order
The workflow SHALL, in order: check its settings, install, build, check that the build can be published without publishing it, update the online database, publish. A failing step SHALL stop the later ones.

#### Scenario: Order of the steps
- **WHEN** the workflow file is read
- **THEN** the steps appear in that order, and none runs after a failed one (no `if:` or `continue-on-error` that overrides it)

#### Scenario: Publishable build
- **WHEN** `npm run build` and then the deploy check of the workflow are run with no Cloudflare login or token
- **THEN** both succeed and nothing is published

### Requirement: Deploy settings
The workflow SHALL take `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `OWNER_EMAIL` from GitHub secrets. If any is missing or empty it SHALL fail at its first step, naming every missing one and printing no value.

#### Scenario: Missing settings
- **WHEN** the check step is run with `OWNER_EMAIL` and `D1_DATABASE_ID` empty and the others set
- **THEN** it exits non-zero, its output names those two and contains none of the other values

#### Scenario: All set
- **WHEN** the check step is run with all six set
- **THEN** it exits zero and its output contains none of the values

### Requirement: Online database migrations
Every deploy SHALL apply the pending committed migrations to the online database, all or none, recorded as for the local database, before the site is published.

#### Scenario: New database
- **WHEN** the database update runs on an empty database
- **THEN** every migration of `drizzle/` is applied and recorded

#### Scenario: Nothing pending
- **WHEN** it runs again
- **THEN** it succeeds and applies no migration

#### Scenario: Failing migration
- **WHEN** a pending migration fails
- **THEN** none of the pending ones is applied and the workflow stops before publishing

### Requirement: First load of the online content
After the migrations, the deploy SHALL load `content/`, photos included, only into a database with no content, all or nothing. A database with content SHALL be left as it is. A content error SHALL fail the deploy.

#### Scenario: First deploy
- **WHEN** the database update runs on an empty database with the repository's content
- **THEN** the database holds its lists, ingredients, recipes and photos, and no user, session or invite

#### Scenario: Later deploy
- **WHEN** it runs on a database with a recipe added from the site
- **THEN** every content table is unchanged

#### Scenario: Content error
- **WHEN** it runs on an empty database with an invalid content file
- **THEN** it exits non-zero, naming the file, and writes no content

### Requirement: Online database only from the deploy
The online database SHALL be used only by the deploy's update and by the backup, which only reads it (capability `yaml-backup`). The update SHALL refuse to start without `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and `D1_DATABASE_ID`, before contacting Cloudflare. No npm script SHALL run either, and the local commands SHALL keep using the local database.

#### Scenario: Run without settings
- **WHEN** the update script is run with none of the three set
- **THEN** it exits non-zero naming them, and creates or changes no database

#### Scenario: Local commands unchanged
- **WHEN** `npm run db:migrate` is run with no `D1_DATABASE_ID`
- **THEN** it updates the local database under the same file name as before this change

### Requirement: Online address and secrets
The published site SHALL be served on the Worker's `workers.dev` address, with preview addresses off. Its Google client id, client secret and owner email SHALL be set by the same deploy, from the settings, as Worker secrets; no value SHALL be committed or printed in the log.

#### Scenario: Configuration
- **WHEN** the Worker configuration is read
- **THEN** `workers.dev` is on and preview addresses are off

#### Scenario: Database id
- **WHEN** the configuration is read with `D1_DATABASE_ID` set, and then unset
- **THEN** the database binding has that id, and then the local placeholder

#### Scenario: Secrets passed to the deploy
- **WHEN** the workflow file is read
- **THEN** the publishing step passes the three values in a file outside the checkout, does not create missing Cloudflare resources, and the workflow prints no secret

### Requirement: Steps for the human
`docs/manual-steps.md` SHALL list in order every step only the human can do to get the site online, and how to check once online that saving a long recipe succeeds within the free plan's limits.

#### Scenario: Complete list
- **WHEN** the section on publishing is read
- **THEN** it covers: the Cloudflare account without a payment card, the `workers.dev` subdomain, the database, the account id, the API token and its permissions, the Google redirect address, the six GitHub secrets, the merge and its log, the first sign-in, the limits check and the removal of the test recipe

