# pr-template Specification

## Purpose
Defines the description template of pull requests `develop` → `master`.
## Requirements
### Requirement: Pull request template sections
The repository SHALL contain `.github/pull_request_template.md`, the description GitHub pre-fills for a PR `develop` → `master`. Its first line SHALL be the comment `<!-- Draft with `/pr-description`. -->`. It SHALL then have the level-2 sections "Features", "Fixes", "Content", "Tooling & CI", "Documentation" and "Process", in this order, each with an empty list item as the line to fill, and last a "Checklist" section with an unchecked item "CI is green". It SHALL contain nothing else (no title, no other sections).

#### Scenario: Header comment
- **WHEN** `.github/pull_request_template.md` is read
- **THEN** its first line is exactly `<!-- Draft with `/pr-description`. -->`

#### Scenario: Topic sections
- **WHEN** `.github/pull_request_template.md` is read
- **THEN** each of the sections `## Features`, `## Fixes`, `## Content`, `## Tooling & CI`, `## Documentation` and `## Process` contains at least one empty list item (`-`) to fill

#### Scenario: CI checklist
- **WHEN** `.github/pull_request_template.md` is read
- **THEN** it has a level-2 heading `## Checklist` containing the unchecked task `- [ ] CI is green`

#### Scenario: Nothing else
- **WHEN** the headings of `.github/pull_request_template.md` are listed
- **THEN** there is no level-1 heading, and the level-2 headings are exactly `Features`, `Fixes`, `Content`, `Tooling & CI`, `Documentation`, `Process` and `Checklist`, in this order

#### Scenario: Passes the format check
- **WHEN** `npm run format:check` is run
- **THEN** it exits 0 with the template present

### Requirement: Template documented
`README.md` SHALL state that PRs `develop` → `master` use `.github/pull_request_template.md`.

#### Scenario: README mention
- **WHEN** `README.md` is read
- **THEN** it names `.github/pull_request_template.md` as the description template of PRs to `master`
