## MODIFIED Requirements

### Requirement: README contents
`README.md` SHALL contain the project description, the tech stack, how to set up and run the app (`npm start`, `npm run site [browser]` and `npm run dev`, with what each does before serving) and an index linking each part moved to `docs/`: `docs/conventions.md` (coding conventions and project checks, with their exact commands, what CI runs and the Dependabot manual step), `docs/content.md` and `docs/manual-steps.md`.

#### Scenario: README sections
- **WHEN** `README.md` is read
- **THEN** it has sections for description, stack, and setup and run, and an index with a link to each of `docs/conventions.md`, `docs/content.md` and `docs/manual-steps.md`, whose files exist; the sections coding conventions, content, manual steps and project checks are no longer in it

#### Scenario: Moved sections
- **WHEN** `docs/conventions.md`, `docs/content.md` and `docs/manual-steps.md` are read
- **THEN** the first has the sections "Coding conventions" and "Project checks", the second "Content" and the third "Manual steps", and their links point to the new locations

#### Scenario: Documented commands work
- **WHEN** each command written in the README's setup and run section and in the project-checks section of `docs/conventions.md` is run in order on a fresh clone
- **THEN** each succeeds without extra undocumented steps

#### Scenario: CI documented
- **WHEN** the project-checks section of `docs/conventions.md` and `docs/manual-steps.md` are read
- **THEN** they describe CI as the `ci-checks` capability requires: the workflow, what fails the PR and what only warns, the Dependabot alerts manual step and the manual step for the first PR

#### Scenario: Run commands documented
- **WHEN** the README's setup and run section and `docs/manual-steps.md` are read
- **THEN** they describe `npm run site [browser]` (the known browsers, Chrome as the default, the warning and the system default browser as fallback, macOS), say that `npm run dev` applies the migrations and imports the content before starting, and the manual steps include running the site command and `npm run dev` after a pull that adds a migration

## ADDED Requirements

### Requirement: Manual steps kept lean
`docs/manual-steps.md` SHALL list only what no automated test covers: what a person judges in the browser (look, colours, animation, touch and keyboard feel) and the infrastructure steps that cannot be automated. It SHALL NOT repeat the numbers and sequences of the spec scenarios, and every scenario that cites a manual step SHALL have a step to cite.

#### Scenario: Only what tests do not cover
- **WHEN** `docs/manual-steps.md` is read
- **THEN** it has no step for photo serving, the default database location or the content templates, which automated tests cover, and it is about 140 lines long

#### Scenario: Specs still point to a step
- **WHEN** each scenario of `openspec/specs/` that cites a manual step in `docs/manual-steps.md` is compared with the file
- **THEN** the file has a step for it

#### Scenario: Headings and links
- **WHEN** `docs/manual-steps.md` is read
- **THEN** its sections are `##` headings under the `#` title, and the fresh-clone step links `../README.md#setup-and-run` and `conventions.md`

### Requirement: README states the header and back button once
`README.md` SHALL state once that every page except the home has the site name in the header and the back button at the bottom right.

#### Scenario: One sentence
- **WHEN** the paragraph on the site header in `README.md` is read
- **THEN** "Every page except the home" appears once for the site name and the back button together
