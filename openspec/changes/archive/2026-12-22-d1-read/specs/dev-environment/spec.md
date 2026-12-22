# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
