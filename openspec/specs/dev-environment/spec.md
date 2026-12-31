# dev-environment Specification

## Purpose
Defines the development environment contract: the Node version and where tools keep their caches, so any agent or the owner can set up and run the project the same way.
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
The committed files SHALL put the npm cache in the git-ignored `.cache/` with no manual setup; `npm_config_cache` in the environment overrides it. Build output (`.cloudflare/` included), `node_modules`, test reports, the default local database folder and the worktree folders `.worktrees/` and `.claude/worktrees/` SHALL be git-ignored, and no check SHALL scan the worktrees.

#### Scenario: Caches inside the repository
- **WHEN** `npm ci` has been run on a fresh clone without `npm_config_cache`, and `npm config get cache` is run from the project root
- **THEN** it prints `<repo>/.cache/npm`, npm warns of no unknown project setting, and `git status` is clean

#### Scenario: Ignored paths
- **WHEN** the project is built and all checks are run
- **THEN** `git status --porcelain` is empty

#### Scenario: Other worktrees are not scanned
- **WHEN** `.worktrees/other/` or `.claude/worktrees/other/` contains a copy of the project with a lint error, an unformatted file, a type error and a failing unit test, and all checks are run in the main checkout
- **THEN** all checks still pass and `git status --porcelain` is empty

### Requirement: Browsers downloaded only on request
Only `npm run browsers:install` SHALL download a browser. No other project command, `npm ci` included, SHALL download one, and only `test:browser` SHALL launch one.

#### Scenario: Browsers only from their command
- **WHEN** the scripts of `package.json` and the files of `scripts/` are read
- **THEN** only `browsers:install` installs or downloads a browser, only `test:browser` runs tests that launch one, and `prepare` does neither

### Requirement: Where the tools keep their files
On a shared device, project commands using Cloudflare's tools SHALL keep their settings, logs, caches and temporary files in git-ignored folders of the repository, and stop if `~/.wrangler` exists. On a dedicated one they SHALL leave the tools' standard locations. Everywhere telemetry is off, the local database is in the repository, and running the site locally contacts no Cloudflare service.

#### Scenario: Settings applied
- **WHEN** the environment module used by `vite.config.ts` and by the database scripts is loaded with `RECIPES_DEVICE=shared`
- **THEN** the folders of the tools' configuration, logs, registry, cache, temporary files and Playwright browsers are all inside the project's `.cache/`, and telemetry and the request metadata download are off

#### Scenario: Dedicated device
- **WHEN** the same module is loaded on a dedicated device, with `HOME` containing `.wrangler/` and `TMPDIR` set
- **THEN** it does not stop, leaves `TMPDIR`, `XDG_CONFIG_HOME`, the `WRANGLER_*_PATH` and `_DIR` variables and `PLAYWRIGHT_BROWSERS_PATH` as they were, and telemetry and the request metadata download are off

#### Scenario: Nothing written outside
- **WHEN** `RECIPES_DEVICE` is `shared`, `HOME` and `TMPDIR` are empty folders inside `.cache/test/`, and `npm run build`, `npm run data:update` and `npx vite preview` are run
- **THEN** both folders hold no file of the Cloudflare tools afterwards

#### Scenario: Home folder of the tools exists
- **WHEN** a command that uses the tools is run with `RECIPES_DEVICE=shared` and `HOME` set to a folder that contains `.wrangler/`
- **THEN** it exits non-zero before starting them, with a message that names the folder and says that they would write there

### Requirement: Kind of device
Project commands using Cloudflare's tools or Playwright's browsers SHALL take `RECIPES_DEVICE` from the environment or, when not set or empty there, from `env.RECIPES_DEVICE` of the project checkout's `.claude/settings.local.json`, also when run in a worktree. `shared` means a shared device; no value or no file, a dedicated one.

#### Scenario: From the environment
- **WHEN** a command runs with `RECIPES_DEVICE=shared` and the checkout's settings file is missing, unreadable or invalid
- **THEN** it treats the device as shared, without an error

#### Scenario: From the checkout, run in a worktree
- **GIVEN** a checkout whose settings file has `env.RECIPES_DEVICE` = `shared`, and a worktree of it whose own settings file has no such value
- **WHEN** a command runs in the worktree without `RECIPES_DEVICE`
- **THEN** it treats the device as shared

#### Scenario: Nothing set
- **WHEN** a command runs without `RECIPES_DEVICE` and the settings file does not exist, or is a JSON object without `env.RECIPES_DEVICE`
- **THEN** it treats the device as dedicated

### Requirement: A doubt about the device stops the command
A command SHALL stop before using the tools when the settings file it needs exists but cannot be read, is not a JSON object or has an `env` that is not an object, or when the value of `RECIPES_DEVICE`, from either source, is not `shared`. The message SHALL name the file or the variable.

#### Scenario: Invalid or unreadable file
- **WHEN** a command runs without `RECIPES_DEVICE` and the settings file is, in turn, invalid JSON, an array, or without read permission
- **THEN** it exits non-zero with a message naming the file, and writes no file of the tools

#### Scenario: Unknown value
- **WHEN** a command runs with `RECIPES_DEVICE=Shared`, or without it and with `"RECIPES_DEVICE": true` in the file
- **THEN** it exits non-zero with a message naming `RECIPES_DEVICE`

### Requirement: Customisable configuration documented
`.env.example` SHALL list every setting a person can customise, with its default, and say which ones a `.env` file applies; internal ones of tests, CI and deploy are left out. The README SHALL explain them and give the ordered setup of a shared and of a dedicated computer. `docs/conventions.md` SHALL require that a change adding a setting updates both.

#### Scenario: Example file
- **WHEN** `.env.example` is read
- **THEN** it has `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `OWNER_EMAIL` empty, and, commented out under a note that `.env` does not apply them, `D1_STATE_PATH`, `CONTENT_PATH`, `PHOTOS_PATH`, `npm_config_cache`, `RECIPES_DEVICE` and `RECIPES_RUNTIME` with their defaults

#### Scenario: README
- **WHEN** `README.md` is read
- **THEN** it gives, in order: copy `.env.example`; choose shared (copy `.claude/settings.local.example.json`, set the runtime) or dedicated (`export npm_config_cache="$HOME/.npm"` in the shell profile); the two variables and their values; Claude Code 2.1.277 or later and `jq`; how to go from dedicated to shared; that nothing is written outside the repository only with `shared`; what each entry of the settings template does

