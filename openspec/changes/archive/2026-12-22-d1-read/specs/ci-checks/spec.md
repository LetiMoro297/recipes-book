# Spec Delta

## MODIFIED Requirements

### Requirement: Content validated
The workflow SHALL have a job `content` that runs `npm run db:migrate` then `npm run content:import`, as separate steps, with `D1_STATE_PATH` set to a folder in the runner's temporary directory. An import error SHALL fail the PR. The local `data:update` is not affected.

#### Scenario: Content job
- **WHEN** the `content` job is read
- **THEN** after `npm ci` it runs `npm run db:migrate` and then `npm run content:import`, `D1_STATE_PATH` is `${{ runner.temp }}/…` (not `data/d1`), and there is no `continue-on-error`

#### Scenario: Invalid content fails
- **WHEN** `D1_STATE_PATH` is a temporary folder, `npm run db:migrate` succeeds and `npm run content:import` runs on invalid content
- **THEN** it exits non-zero

#### Scenario: Valid content passes
- **WHEN** the same two commands run locally on the current `content/`
- **THEN** both exit 0
