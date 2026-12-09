## MODIFIED Requirements

### Requirement: README documents the project
`README.md` SHALL contain: the project description, the tech stack, the coding conventions, how to set up and run the app, the git hooks (installed by `npm ci`, not by `npm ci --ignore-scripts`; what each checks; that they are never bypassed), the manual steps (service worker active and controlling the page, installing the app as a PWA from a desktop browser, the hook checks), and the project checks with their exact commands.

#### Scenario: README sections
- **WHEN** `README.md` is read
- **THEN** it has sections for description, stack, coding conventions, setup and run, manual steps, and project checks

#### Scenario: Documented commands work
- **WHEN** each command written in the README's setup, run and project-checks sections is run in order on a fresh clone
- **THEN** each succeeds without extra undocumented steps

#### Scenario: Hooks documented
- **WHEN** the README's setup section is read
- **THEN** it states that `npm ci` installs the `pre-commit` and `commit-msg` hooks, that `npm ci --ignore-scripts` does not, what each hook checks, and that the manual steps cover them
