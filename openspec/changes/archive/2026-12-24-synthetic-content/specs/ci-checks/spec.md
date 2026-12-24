## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Content validated
**Reason**: There is no real content in the repository to validate.
**Migration**: A unit test imports the synthetic data (capability `content-files`, "Synthetic data"), so the `checks` job covers it. The `content` job is deleted.
