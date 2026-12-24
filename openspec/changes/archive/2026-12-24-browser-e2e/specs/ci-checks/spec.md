# Spec Delta

## ADDED Requirements

### Requirement: Browsers installed for the browser tests
The workflows that run the project checks (`ci.yml` and `staging.yml`) SHALL install Chromium and WebKit, with their system libraries, by `npm run browsers:install`, inside the checkout, before `npm run test:browser`. A failed install or browser test SHALL fail the job.

#### Scenario: Install before the tests
- **WHEN** `ci.yml` and `staging.yml` are read
- **THEN** the `checks` job has a step `npm run browsers:install -- --with-deps` before the step `npm run test:browser`, both with `if: ${{ !cancelled() }}` and no `continue-on-error`, and no browser setup action

#### Scenario: Push to develop and PR to master
- **WHEN** `develop` is pushed, or a PR to `master` is opened
- **THEN** the run's `checks` job runs the browser tests in the four combinations, and a failing one fails the run and stops the publish

## MODIFIED Requirements

### Requirement: Project checks fail the PR
The workflow SHALL have a job `checks` that runs, as separate steps and in this order, the commands of the `docs/conventions.md` "Project checks" table: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`, `npm run test:e2e`, `npm run test:browser`. A failing step SHALL NOT prevent the later ones from running, and SHALL fail the job.

#### Scenario: Project checks reported
- **WHEN** the `checks` job and the `docs/conventions.md` "Project checks" table are read
- **THEN** the job has one step per table command, with exactly that command, in the table's order, every step after the first has `if: ${{ !cancelled() }}` (so one failing check does not hide the others) and none has `continue-on-error`; the only other steps after `npm ci` install the browsers

### Requirement: CI documented
`docs/conventions.md` SHALL state that CI is `.github/workflows/ci.yml`, runs on every PR to `master`, which checks it runs, and which results fail the PR (the project checks, the OpenSpec validation, the commit messages) and which only warn (`npm audit`). It SHALL have a manual step for the first PR to `master`. `AGENTS.md` SHALL stay accurate about CI.

#### Scenario: README states what CI runs
- **WHEN** the "Project checks" section of `docs/conventions.md` is read
- **THEN** it names `.github/workflows/ci.yml`, the six table checks, `openspec validate --all --strict`, commitlint on the PR commits and `npm audit`, and says that only `npm audit` is a warning

#### Scenario: Manual step for the first PR
- **WHEN** `docs/manual-steps.md` are read
- **THEN** a step "CI" says that on the first PR to `master` the run shows the jobs `checks`, `openspec`, `commitlint` and `audit`, that the `checks` log shows the browser tests in Chromium and WebKit, and that an `npm audit` finding is a warning annotation and not a failure

#### Scenario: AGENTS.md accurate
- **WHEN** `AGENTS.md` is read
- **THEN** its statements on CI ("CI runs all of them on every PR to `master`", the human merges when CI is green) are true of the workflow, and the file is unchanged by this change

## REMOVED Requirements

### Requirement: No browser in CI
**Reason**: CI now runs the browser tests.
**Migration**: "Browsers installed for the browser tests".
