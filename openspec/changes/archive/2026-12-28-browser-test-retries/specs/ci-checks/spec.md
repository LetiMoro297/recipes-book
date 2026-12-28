## ADDED Requirements

### Requirement: Browser test traces uploaded
The `checks` job of `ci.yml` and `staging.yml` SHALL upload the traces of the browser tests as an artifact of the run, after those tests, whether they passed or failed. A run with no trace SHALL upload nothing and SHALL NOT fail for it. The artifacts of different attempts of one run SHALL NOT clash.

#### Scenario: Upload step
- **WHEN** `ci.yml` and `staging.yml` are read
- **THEN** after `npm run test:browser` the `checks` job has a step using `actions/upload-artifact`, with `if: ${{ !cancelled() }}` and no `continue-on-error`, path `test-results/`, `if-no-files-found: ignore`, and a name containing `github.run_attempt`

#### Scenario: Flaky run
- **WHEN** a browser test fails once and passes on the retry in a run on GitHub
- **THEN** the run is green and offers an artifact holding the trace of the failed attempt

## MODIFIED Requirements

### Requirement: CI runs on PRs to master
The repository SHALL contain the GitHub Actions workflow `.github/workflows/ci.yml`. It SHALL run on `pull_request` events targeting `master` and on no other event (no `push`, no `pull_request_target`, no schedule). Its token permissions SHALL be `contents: read` and no job SHALL use a secret. A newer run for the same PR SHALL cancel the one in progress. Every job SHALL have a `timeout-minutes`.

#### Scenario: Trigger and permissions
- **WHEN** `.github/workflows/ci.yml` is read
- **THEN** `on` contains only `pull_request` with `branches: [master]`, `permissions` is exactly `contents: read`, a `concurrency` group with `cancel-in-progress: true` is set, every job has `timeout-minutes`, and no `secrets.` expression appears

#### Scenario: Environment
- **WHEN** the steps of every job that runs project code (`checks`, `openspec`, `content`) are read
- **THEN** Node is set up with `actions/setup-node` and `node-version-file: .nvmrc`, and the dependencies are installed with `npm ci` before any other command

#### Scenario: Official actions only
- **WHEN** the `uses:` entries of the workflow are listed
- **THEN** they are only `actions/checkout`, `actions/setup-node` and `actions/upload-artifact`, each pinned by major tag (`@vN`)

### Requirement: Project checks fail the PR
The workflow SHALL have a job `checks` that runs, as separate steps and in this order, the commands of the `docs/conventions.md` "Project checks" table: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`, `npm run test:e2e`, `npm run test:browser`. A failing step SHALL NOT prevent the later ones from running, and SHALL fail the job.

#### Scenario: Project checks reported
- **WHEN** the `checks` job and the `docs/conventions.md` "Project checks" table are read
- **THEN** the job has one step per table command, with exactly that command, in the table's order, every step after the first has `if: ${{ !cancelled() }}` (so one failing check does not hide the others) and none has `continue-on-error`; the only other steps after `npm ci` install the browsers and upload their traces

