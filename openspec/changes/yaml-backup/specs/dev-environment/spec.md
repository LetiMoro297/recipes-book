## MODIFIED Requirements

### Requirement: No browser downloaded
No project command SHALL download or launch a browser.

#### Scenario: Browsers only from the site command
- **WHEN** the scripts of `package.json` and the files of `scripts/` are read
- **THEN** none installs, downloads or opens a browser

### Requirement: README contents
`README.md` SHALL contain the project description, the tech stack, how to set up and run the app (`npm run dev`, with what it does before serving) and an index linking each part moved to `docs/`: `docs/conventions.md` (coding conventions and project checks, with their exact commands, what CI runs and the Dependabot manual step), `docs/content.md` and `docs/manual-steps.md`.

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
- **WHEN** `README.md` and the files of `docs/` outside `adr/` and `agents/` are read
- **THEN** the README's setup and run section says that `npm run dev` applies the migrations, imports the content and serves `http://localhost:3000`, the manual steps include running it after a pull that adds a migration, and none mentions `npm start`, `npm run site` or `npm run content:add`

### Requirement: README hooks and manual steps
`README.md` SHALL also contain the git hooks (installed by `npm ci`, not by `npm ci --ignore-scripts`; what each checks; that they are never bypassed). `docs/manual-steps.md` SHALL contain the manual steps (service worker active and controlling the page, installing the app as a PWA from a desktop browser, the backup, the hook checks, the first CI run).

#### Scenario: Hooks documented
- **WHEN** the README's setup section is read
- **THEN** it states that `npm ci` installs the `pre-commit` and `commit-msg` hooks, that `npm ci --ignore-scripts` does not, what each hook checks, and that the manual steps (`docs/manual-steps.md`) cover them

### Requirement: Cloudflare tools stay inside the repository
Every project command that uses Cloudflare's tools SHALL keep their settings, logs, caches, temporary files and local data inside the repository, in git-ignored folders, with no manual setup. Their telemetry SHALL be off, and no command SHALL contact Cloudflare to run the site locally.

#### Scenario: Settings applied
- **WHEN** the environment module used by `vite.config.ts` and by the database scripts is loaded
- **THEN** the folders of the tools' configuration, logs, registry, cache and temporary files are all inside the project's `.cache/`, and telemetry and the request metadata download are off

#### Scenario: Nothing written outside
- **WHEN** `HOME` and `TMPDIR` are set to empty folders inside `.cache/test/` and `npm run build`, `npm run data:update` and `npx vite preview` are run
- **THEN** both folders hold no file of the Cloudflare tools afterwards

#### Scenario: Home folder of the tools exists
- **WHEN** a command that uses the tools is run with `HOME` set to a folder that contains `.wrangler/`
- **THEN** it exits non-zero before starting them, with a message that names the folder and says that they would write there
