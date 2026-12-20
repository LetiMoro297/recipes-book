# dev-environment Specification

## Purpose
Defines the development environment contract: the Node version, where tools keep their caches, and what the README documents, so any agent or the owner can set up and run the project the same way.

## Requirements

### Requirement: Node 26 pinned
The project SHALL require Node 26 through `engines.node` in `package.json` and `.nvmrc`, and npm SHALL refuse to install on another major version.

#### Scenario: Pin files agree
- **WHEN** `package.json` and `.nvmrc` are read
- **THEN** `engines.node` accepts every 26.x version and no other major, and `.nvmrc` selects Node 26

#### Scenario: Other Node versions refused
- **WHEN** `package.json` and `.npmrc` are read
- **THEN** `engines.node` accepts only 26.x versions and `.npmrc` sets `engine-strict=true`, so npm refuses to install on any other Node version

### Requirement: Caches and ignored paths
The npm cache and the node-gyp headers (used if a native module must be compiled) SHALL be stored in `.cache/` inside the repository, which SHALL be git-ignored, using only files committed in the repository (no manual environment setup). Build output, `node_modules`, test reports, the default database directory and the `.worktrees/` directory (change worktrees created inside the repository) SHALL be git-ignored.

#### Scenario: Caches inside the repository
- **WHEN** `npm ci` has been run on a fresh clone, and `npm config get cache` and `npm config get devdir` are run from the project root
- **THEN** `npm config get cache` prints `<repo>/.cache/npm`, the node-gyp headers directory printed by `npm config get devdir` is under `<repo>/.cache/`, and `git status` is clean

#### Scenario: Ignored paths
- **WHEN** the project is built and all checks are run
- **THEN** `git status --porcelain` is empty

#### Scenario: Other worktrees are not scanned
- **WHEN** `.worktrees/other/` contains a copy of the project with a lint error, an unformatted file, a type error and a failing unit test, and all checks are run in the main checkout
- **THEN** all checks still pass and `git status --porcelain` is empty

### Requirement: No browser downloaded
No browser SHALL be downloaded by any project command, and the only command that launches one is `npm run site` (capability `app-runtime`), which opens a browser already installed on the machine.

#### Scenario: Browsers only from the site command
- **WHEN** the scripts of `package.json` and the files of `scripts/` are read
- **THEN** no script installs or downloads a browser, and only `scripts/site.ts` (run by `npm run site`) launches one, through the system `open` command

### Requirement: README contents
`README.md` SHALL contain: the project description, the tech stack, the coding conventions, how to set up and run the app (`npm start`, `npm run site [browser]` and `npm run dev`, with what each does before serving), and the project checks with their exact commands, followed by what CI runs and the Dependabot manual step.

#### Scenario: README sections
- **WHEN** `README.md` is read
- **THEN** it has sections for description, stack, coding conventions, setup and run, manual steps, and project checks

#### Scenario: Documented commands work
- **WHEN** each command written in the README's setup, run and project-checks sections is run in order on a fresh clone
- **THEN** each succeeds without extra undocumented steps

#### Scenario: CI documented
- **WHEN** the README's project-checks section and manual steps are read
- **THEN** they describe CI as the `ci-checks` capability requires: the workflow, what fails the PR and what only warns, the Dependabot alerts manual step and the manual step for the first PR

#### Scenario: Run commands documented
- **WHEN** the README's setup and run section and manual steps are read
- **THEN** they describe `npm run site [browser]` (the known browsers, Chrome as the default, the warning and the system default browser as fallback, macOS), say that `npm run dev` applies the migrations and imports the content before starting, and the manual steps include running the site command and `npm run dev` after a pull that adds a migration

### Requirement: README hooks and manual steps
`README.md` SHALL also contain the git hooks (installed by `npm ci`, not by `npm ci --ignore-scripts`; what each checks; that they are never bypassed) and the manual steps (service worker active and controlling the page, installing the app as a PWA from a desktop browser, the site command, the hook checks, the first CI run).

#### Scenario: Hooks documented
- **WHEN** the README's setup section is read
- **THEN** it states that `npm ci` installs the `pre-commit` and `commit-msg` hooks, that `npm ci --ignore-scripts` does not, what each hook checks, and that the manual steps cover them
