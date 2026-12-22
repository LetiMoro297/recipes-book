# pr-template Specification

## Purpose
Defines the description template of pull requests `develop` → `master`.
## Requirements
### Requirement: Template documented
`docs/conventions.md` SHALL state that PRs `develop` → `master` use `.github/pull_request_template.md`.

#### Scenario: README mention
- **WHEN** `docs/conventions.md` is read
- **THEN** it names `.github/pull_request_template.md` as the description template of PRs to `master`

### Requirement: Pull request template header and sections
The repository SHALL contain `.github/pull_request_template.md`, the description GitHub pre-fills for a PR `develop` → `master`. Its first line SHALL be the comment `<!-- Draft with `/pr-description`. -->`. It SHALL then have the level-2 sections "What changes for users" (only a guidance comment) and "Other changes" (an empty list item as the line to fill), in this order.

#### Scenario: Header comment
- **WHEN** `.github/pull_request_template.md` is read
- **THEN** its first line is exactly `<!-- Draft with `/pr-description`. -->`

#### Scenario: Topic sections
- **WHEN** `.github/pull_request_template.md` is read
- **THEN** the section `## What changes for users` contains an HTML comment of guidance (a summary, then one subsection per visible change with before/after screenshots) and no list item, and the section `## Other changes` contains at least one empty list item (`-`) to fill

### Requirement: Pull request template checklist
After those sections the template SHALL end with a "Checklist" section with an unchecked item "CI is green". It SHALL contain nothing else (no title, no other sections).

#### Scenario: CI checklist
- **WHEN** `.github/pull_request_template.md` is read
- **THEN** it has a level-2 heading `## Checklist` containing the unchecked task `- [ ] CI is green`

#### Scenario: Nothing else
- **WHEN** the headings of `.github/pull_request_template.md` are listed
- **THEN** there is no level-1 heading, and the level-2 headings are exactly `What changes for users`, `Other changes` and `Checklist`, in this order

#### Scenario: Passes the format check
- **WHEN** `npm run format:check` is run
- **THEN** it exits 0 with the template present

