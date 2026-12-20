## MODIFIED Requirements

### Requirement: Project checks fail the PR
The workflow SHALL have a job `checks` that runs, as separate steps and in this order, the commands of the `docs/conventions.md` "Project checks" table: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`, `npm run test:e2e`. A failing step SHALL NOT prevent the later ones from running, and SHALL fail the job.

#### Scenario: Project checks reported
- **WHEN** the `checks` job and the `docs/conventions.md` "Project checks" table are read
- **THEN** the job has one step per table command, with exactly that command, in the table's order, and every step after the first has `if: ${{ !cancelled() }}` (so one failing check does not hide the others) and none has `continue-on-error`

### Requirement: Dependabot alerts only
The repository SHALL NOT contain `.github/dependabot.yml`. Dependabot alerts are enabled by the human in the GitHub settings, and `docs/conventions.md` SHALL document that manual step.

#### Scenario: No Dependabot file
- **WHEN** `.github/` is listed
- **THEN** there is no `dependabot.yml` (nor `dependabot.yaml`)

#### Scenario: Manual step documented
- **WHEN** `docs/conventions.md` is read
- **THEN** it says that the human enables Dependabot alerts in the repository's GitHub settings (Settings → Code security → Dependabot alerts) and that there is no configuration file and no update PRs

### Requirement: CI documented
`docs/conventions.md` SHALL state that CI is `.github/workflows/ci.yml`, runs on every PR to `master`, which checks it runs, and which results fail the PR (the project checks, the OpenSpec validation, the commit messages) and which only warn (`npm audit`). It SHALL have a manual step for the first PR to `master`. `AGENTS.md` SHALL stay accurate about CI.

#### Scenario: README states what CI runs
- **WHEN** the "Project checks" section of `docs/conventions.md` is read
- **THEN** it names `.github/workflows/ci.yml`, the five table checks, `openspec validate --all --strict`, commitlint on the PR commits and `npm audit`, and says that only `npm audit` is a warning

#### Scenario: Manual step for the first PR
- **WHEN** `docs/manual-steps.md` are read
- **THEN** a step "CI" says that on the first PR to `master` the run shows the jobs `checks`, `openspec`, `commitlint` and `audit`, that the `checks` log has no browser download, and that an `npm audit` finding is a warning annotation and not a failure

#### Scenario: AGENTS.md accurate
- **WHEN** `AGENTS.md` is read
- **THEN** its statements on CI ("CI runs all of them on every PR to `master`", the human merges when CI is green) are true of the workflow, and the file is unchanged by this change
