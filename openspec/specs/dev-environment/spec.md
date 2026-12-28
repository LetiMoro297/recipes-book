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
The npm cache SHALL be stored in `.cache/` inside the repository, which SHALL be git-ignored, using only files committed in the repository (no manual environment setup). Build output (`.cloudflare/` included), `node_modules`, test reports, the default local database folder and the `.worktrees/` directory (change worktrees created inside the repository) SHALL be git-ignored.

#### Scenario: Caches inside the repository
- **WHEN** `npm ci` has been run on a fresh clone, and `npm config get cache` is run from the project root
- **THEN** it prints `<repo>/.cache/npm`, npm warns of no unknown project setting, and `git status` is clean

#### Scenario: Ignored paths
- **WHEN** the project is built and all checks are run
- **THEN** `git status --porcelain` is empty

#### Scenario: Other worktrees are not scanned
- **WHEN** `.worktrees/other/` contains a copy of the project with a lint error, an unformatted file, a type error and a failing unit test, and all checks are run in the main checkout
- **THEN** all checks still pass and `git status --porcelain` is empty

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

### Requirement: Browsers downloaded only on request
Only `npm run browsers:install` SHALL download a browser, and only into the repository. No other project command, `npm ci` included, SHALL download one, and only `test:browser` SHALL launch one.

#### Scenario: Browsers only from their command
- **WHEN** the scripts of `package.json` and the files of `scripts/` are read
- **THEN** only `browsers:install` installs or downloads a browser, only `test:browser` runs tests that launch one, and `prepare` does neither

