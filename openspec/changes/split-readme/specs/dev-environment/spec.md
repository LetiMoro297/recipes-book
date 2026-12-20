## MODIFIED Requirements

### Requirement: README contents
`README.md` SHALL contain the project description, the tech stack, how to set up and run the app (`npm start`, `npm run site [browser]` and `npm run dev`, with what each does before serving) and an index linking each part moved to `docs/`: `docs/conventions.md` (coding conventions and project checks, with their exact commands, what CI runs and the Dependabot manual step), `docs/content.md` and `docs/manual-steps.md`.

#### Scenario: README sections
- **WHEN** `README.md` is read
- **THEN** it has sections for description, stack, and setup and run, and an index with a link to each of `docs/conventions.md`, `docs/content.md` and `docs/manual-steps.md`, whose files exist; the sections coding conventions, content, manual steps and project checks are no longer in it

#### Scenario: Moved sections
- **WHEN** `docs/conventions.md`, `docs/content.md` and `docs/manual-steps.md` are read
- **THEN** the first has the sections "Coding conventions" and "Project checks", the second "Content" and the third "Manual steps", each with its text unchanged by the move except for links, which point to the new locations

#### Scenario: Documented commands work
- **WHEN** each command written in the README's setup and run section and in the project-checks section of `docs/conventions.md` is run in order on a fresh clone
- **THEN** each succeeds without extra undocumented steps

#### Scenario: CI documented
- **WHEN** the project-checks section of `docs/conventions.md` and `docs/manual-steps.md` are read
- **THEN** they describe CI as the `ci-checks` capability requires: the workflow, what fails the PR and what only warns, the Dependabot alerts manual step and the manual step for the first PR

#### Scenario: Run commands documented
- **WHEN** the README's setup and run section and `docs/manual-steps.md` are read
- **THEN** they describe `npm run site [browser]` (the known browsers, Chrome as the default, the warning and the system default browser as fallback, macOS), say that `npm run dev` applies the migrations and imports the content before starting, and the manual steps include running the site command and `npm run dev` after a pull that adds a migration

### Requirement: README hooks and manual steps
`README.md` SHALL also contain the git hooks (installed by `npm ci`, not by `npm ci --ignore-scripts`; what each checks; that they are never bypassed). `docs/manual-steps.md` SHALL contain the manual steps (service worker active and controlling the page, installing the app as a PWA from a desktop browser, the site command, the hook checks, the first CI run).

#### Scenario: Hooks documented
- **WHEN** the README's setup section is read
- **THEN** it states that `npm ci` installs the `pre-commit` and `commit-msg` hooks, that `npm ci --ignore-scripts` does not, what each hook checks, and that the manual steps (`docs/manual-steps.md`) cover them
