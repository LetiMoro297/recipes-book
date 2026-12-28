# Spec Delta

## ADDED Requirements

### Requirement: No Dependabot file
The repository SHALL NOT contain `.github/dependabot.yml`. Dependabot alerts are enabled by the human in the GitHub settings.

#### Scenario: No Dependabot file
- **WHEN** `.github/` is listed
- **THEN** there is no `dependabot.yml` (nor `dependabot.yaml`)

## MODIFIED Requirements

### Requirement: Project checks fail the PR
The workflow SHALL have a job `checks` that runs, as separate steps and in this order, `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`, `npm run test:e2e`, `npm run test:browser`. A failing step SHALL NOT prevent the later ones from running, and SHALL fail the job.

#### Scenario: Project checks reported
- **WHEN** the `checks` job is compared with the six commands listed in the test itself
- **THEN** the job has one step per command, with exactly that command, in that order, every step after the first has `if: ${{ !cancelled() }}` (so one failing check does not hide the others) and none has `continue-on-error`; the only other steps after `npm ci` install the browsers

## REMOVED Requirements

### Requirement: Dependabot alerts only
**Reason**: Half of it asks for documentation content.
**Migration**: "No Dependabot file" keeps the rest; `docs/conventions.md` still describes the alerts.

### Requirement: CI documented
**Reason**: It only asks for documentation content; no test reads Markdown.
**Migration**: `docs/conventions.md` keeps describing CI, checked by review.
