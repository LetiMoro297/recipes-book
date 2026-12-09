# pr-template Specification

## Purpose
Defines the description template of pull requests `develop` → `master`.
## Requirements
### Requirement: Pull request template
The repository SHALL contain `.github/pull_request_template.md`, the description GitHub pre-fills for a PR `develop` → `master`. It SHALL have a "Sessions" section, with a short comment telling to list the sessions merged into `develop` since the last PR to `master`, one line each, and an empty list item as the line to fill. It SHALL have a "Checklist" section with an unchecked item "CI is green". It SHALL contain nothing else (no title, no other sections).

#### Scenario: Sessions section
- **WHEN** `.github/pull_request_template.md` is read
- **THEN** it has a level-2 heading `## Sessions`, followed by a comment that says one line per session merged into `develop` since the last PR, and by at least one list item to fill

#### Scenario: CI checklist
- **WHEN** `.github/pull_request_template.md` is read
- **THEN** it has a level-2 heading `## Checklist` containing the unchecked task `- [ ] CI is green`

#### Scenario: Nothing else
- **WHEN** the level-2 headings of `.github/pull_request_template.md` are listed
- **THEN** they are exactly `Sessions` and `Checklist`, in this order

#### Scenario: Passes the format check
- **WHEN** `npm run format:check` is run
- **THEN** it exits 0 with the template present

### Requirement: Template documented
`README.md` SHALL state that PRs `develop` → `master` use `.github/pull_request_template.md`.

#### Scenario: README mention
- **WHEN** `README.md` is read
- **THEN** it names `.github/pull_request_template.md` as the description template of PRs to `master`
