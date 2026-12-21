## ADDED Requirements

### Requirement: Content validated
The workflow SHALL have a job `content` that runs `npm run db:migrate` then `npm run content:import`, as separate steps, with `DATABASE_PATH` set to a file in the runner's temporary directory. An import error SHALL fail the PR. The local `data:update` is not affected.

#### Scenario: Content job
- **WHEN** the `content` job is read
- **THEN** after `npm ci` it runs `npm run db:migrate` and then `npm run content:import`, `DATABASE_PATH` is `${{ runner.temp }}/…` (not `data/recipes.db`), and there is no `continue-on-error`

#### Scenario: Invalid content fails
- **WHEN** `DATABASE_PATH` is a temporary file, `npm run db:migrate` succeeds and `npm run content:import` runs on invalid content
- **THEN** it exits non-zero

#### Scenario: Valid content passes
- **WHEN** the same two commands run locally on the current `content/`
- **THEN** both exit 0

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
- **THEN** they are only `actions/checkout` and `actions/setup-node`, each pinned by major tag (`@vN`)

### Requirement: CI documented
`docs/conventions.md` SHALL state that CI is `.github/workflows/ci.yml`, runs on every PR to `master`, which checks it runs, and which results fail the PR (the project checks, the content import, the OpenSpec validation, the commit messages) and which only warn (`npm audit`). It SHALL have a manual step for the first PR to `master`. `AGENTS.md` SHALL stay accurate about CI.

#### Scenario: README states what CI runs
- **WHEN** the "Project checks" section of `docs/conventions.md` is read
- **THEN** it names `.github/workflows/ci.yml`, the five table checks, the content import (`db:migrate` then `content:import` on a temporary database), `openspec validate --all --strict`, commitlint on the PR commits and `npm audit`, and says that only `npm audit` is a warning

#### Scenario: Manual step for the first PR
- **WHEN** `docs/manual-steps.md` are read
- **THEN** a step "CI" says that on the first PR to `master` the run shows the jobs `checks`, `content`, `openspec`, `commitlint` and `audit`, that the `checks` log has no browser download, and that an `npm audit` finding is a warning annotation and not a failure

#### Scenario: AGENTS.md accurate
- **WHEN** `AGENTS.md` is read
- **THEN** its statements on CI ("CI runs all of them on every PR to `master`", the human merges when CI is green) are true of the workflow, and the file is unchanged by this change
