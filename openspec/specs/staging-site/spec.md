# staging-site Specification

## Purpose

Defines the staging site: a second copy of the recipes book, published from `develop` after the checks, holding only synthetic data and kept apart from production.

## Requirements

### Requirement: Staging runs on develop
A GitHub Actions workflow SHALL run on every push to `develop` and when started by hand, and on no other event. A run not on `develop` SHALL fail before publishing or touching a database. Runs SHALL NOT overlap, and a running one SHALL NOT be cancelled. The workflow SHALL have read-only access to the repository and create no PR, branch, tag or commit.

#### Scenario: Triggers and permissions
- **WHEN** the workflow file is read
- **THEN** its triggers are only a push to `develop` and `workflow_dispatch`, its permissions are `contents: read`, and it has a concurrency group of its own with `cancel-in-progress: false`

#### Scenario: Manual run on another branch
- **WHEN** the branch check is run for `refs/heads/master`
- **THEN** it exits non-zero, saying to run the workflow on `develop`, and no later step or job runs

### Requirement: Publish only when the checks pass
The staging workflow SHALL run every command of the "Project checks" table of `docs/conventions.md`, each reported even when an earlier one fails. It SHALL update the staging database and publish only when all of them passed.

#### Scenario: Same checks as CI
- **WHEN** the workflow and the table are read
- **THEN** the checks job has one step per table command, in order, every step after the first check has `if: ${{ !cancelled() }}`, none has `continue-on-error`, and the job that publishes `needs` it with no `if:` of its own

### Requirement: Staging is a separate Worker and database
Staging SHALL be published as the Worker `recipes-book-staging`, bound to its own D1 database, on its `workers.dev` address with preview addresses off. Production's Worker name and database SHALL stay as before.

#### Scenario: Staging configuration
- **WHEN** the Worker configuration is read as the staging workflow sets it
- **THEN** the Worker is `recipes-book-staging`, its database is `recipes-book-staging` with the id of `STAGING_D1_DATABASE_ID`, `workers.dev` is on and preview addresses are off

#### Scenario: Production configuration
- **WHEN** it is read without the staging setting
- **THEN** the Worker and the database are named `recipes-book`

### Requirement: Staging settings
The workflow SHALL take `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `STAGING_D1_DATABASE_ID`, `D1_DATABASE_ID`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `OWNER_EMAIL` from GitHub secrets. If any is empty, or the two database ids are equal, it SHALL fail before building, naming the problem and printing no value. The Worker's three secrets SHALL be passed as for production.

#### Scenario: Missing setting
- **WHEN** the settings check is run with `STAGING_D1_DATABASE_ID` empty
- **THEN** it exits non-zero, names it and prints no value

#### Scenario: Staging set to the production database
- **WHEN** the settings check is run with the two database ids equal
- **THEN** it exits non-zero and prints no value

#### Scenario: Secrets passed to the deploy
- **WHEN** the workflow file is read
- **THEN** the publishing step passes the three values in a file outside the checkout, does not create missing Cloudflare resources, and no step prints a secret

### Requirement: Production database is never touched
The command that updates the staging database SHALL refuse to start, before contacting Cloudflare, when the token, the account id, the staging database id or the production database id is missing, or when the two ids are equal. No npm script SHALL run it.

#### Scenario: Without settings
- **WHEN** it is run with none of them set, with or without the reset
- **THEN** it exits non-zero naming them, and creates or changes no database

#### Scenario: Same id
- **WHEN** it is run with the two ids equal
- **THEN** it exits non-zero, and creates or changes no database

### Requirement: Synthetic data only into an empty database
Every staging run SHALL apply the pending migrations to the staging database and then load `tests/fixtures/content/`, photos included, only if the database has no content. An error in either SHALL stop the run before publishing.

#### Scenario: New database
- **WHEN** the update runs on an empty database
- **THEN** every migration is applied and the database holds the synthetic recipes, ingredients, lists and photos

#### Scenario: Data kept across deploys
- **WHEN** it runs again after a recipe was added and another removed
- **THEN** every table is unchanged

#### Scenario: Invalid data
- **WHEN** the database is empty and a content file has an error
- **THEN** the command exits non-zero naming the file, and no content is written

### Requirement: Manual reset
A run started by hand SHALL delete everything in the staging database, accounts, sessions, invites and activity log included, then apply the migrations and load the synthetic data, before publishing. A run started by a push SHALL never delete anything.

#### Scenario: Reset
- **WHEN** the reset runs on a database with an added recipe, a user, a session and an invite
- **THEN** its content equals that of a newly loaded database, and there is no user, session, invite or activity

#### Scenario: Reset of an empty database
- **WHEN** the reset runs on a database with no table
- **THEN** it succeeds and the database is loaded

#### Scenario: Only by hand
- **WHEN** the workflow file is read
- **THEN** the reset is requested only when the event is `workflow_dispatch`

### Requirement: Staging steps for the human
`docs/manual-steps.md` SHALL have a section "Staging site" listing in order the steps only the human can do, and how to reset the data.

#### Scenario: Complete list
- **WHEN** the section is read
- **THEN** it covers: the database `recipes-book-staging`, the secret `STAGING_D1_DATABASE_ID` and the reused ones, the redirect URI of the staging address, the first run by a push of `develop`, the first sign-in, the check that a change survives a second deploy, the reset (available once the workflow is on `master`, run on `develop`, deletes everything) and that staging has no backup
