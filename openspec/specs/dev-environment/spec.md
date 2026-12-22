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
The npm cache and the node-gyp headers (used if a native module must be compiled) SHALL be stored in `.cache/` inside the repository, which SHALL be git-ignored, using only files committed in the repository (no manual environment setup). Build output (`.cloudflare/` included), `node_modules`, test reports, the default local database folder and the `.worktrees/` directory (change worktrees created inside the repository) SHALL be git-ignored.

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

### Requirement: README hooks and manual steps
`README.md` SHALL also contain the git hooks (installed by `npm ci`, not by `npm ci --ignore-scripts`; what each checks; that they are never bypassed). `docs/manual-steps.md` SHALL contain the manual steps (service worker active and controlling the page, installing the app as a PWA from a desktop browser, the site command, the hook checks, the first CI run).

#### Scenario: Hooks documented
- **WHEN** the README's setup section is read
- **THEN** it states that `npm ci` installs the `pre-commit` and `commit-msg` hooks, that `npm ci --ignore-scripts` does not, what each hook checks, and that the manual steps (`docs/manual-steps.md`) cover them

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

### Requirement: Cloudflare tools stay inside the repository
Every project command that uses Cloudflare's tools SHALL keep their settings, logs, caches, temporary files and local data inside the repository, in git-ignored folders, with no manual setup. Their telemetry SHALL be off, and no command SHALL contact Cloudflare to run the site locally.

#### Scenario: Settings applied
- **WHEN** the environment module used by `vite.config.ts` and by the database scripts is loaded
- **THEN** the folders of the tools' configuration, logs, registry, cache and temporary files are all inside the project's `.cache/`, and telemetry and the request metadata download are off

#### Scenario: Nothing written outside
- **WHEN** `HOME` and `TMPDIR` are set to empty folders inside `.cache/test/` and `npm run build`, `npm run data:update` and `npm start` are run
- **THEN** both folders hold no file of the Cloudflare tools afterwards

#### Scenario: Home folder of the tools exists
- **WHEN** a command that uses the tools is run with `HOME` set to a folder that contains `.wrangler/`
- **THEN** it exits non-zero before starting them, with a message that names the folder and says that they would write there

