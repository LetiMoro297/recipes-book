# project-checks Specification

## Purpose
Defines the project checks every change must pass. They complete the evaluation criteria used to judge any change.
## Requirements
### Requirement: Check commands
The project SHALL provide these npm scripts, each exiting 0 when the check passes and non-zero otherwise: `lint` (ESLint), `format:check` (Prettier, check only), `check` (`svelte-check` type check), `test:unit` (Vitest, single run), `test:e2e` (Playwright as a test runner, no browser), `test:browser` (Playwright in Chromium and WebKit). A `format` script SHALL rewrite files with Prettier.

#### Scenario: All checks pass
- **GIVEN** the browsers are installed with `npm run browsers:install`
- **WHEN** `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`, `npm run test:e2e` and `npm run test:browser` are run on the repository, in CI or locally (where `test:browser` runs outside the agents' sandbox, by the human or at their request)
- **THEN** all six exit with code 0

#### Scenario: Violations are detected
- **WHEN** a file is changed to contain a lint error, or an unformatted line, or a type error
- **THEN** respectively `npm run lint`, `npm run format:check` and `npm run check` exit with a non-zero code

### Requirement: Unit tests
Unit tests SHALL run with Vitest without a browser and without touching the default database. The suite SHALL cover the local D1 database and the migration mechanism.

#### Scenario: Unit suite
- **WHEN** `npm run test:unit` is run
- **THEN** the suite runs at least one test of the local database (location, foreign keys) and one of the migrations (apply, idempotent), and `data/d1` is not created or modified

### Requirement: Spec scenarios covered by tests
Each scenario that can be automated without reading Markdown SHALL be covered by at least one unit or e2e test. The others are verified by hand or by review. A scenario citing a manual step in `docs/manual-steps.md` is verified by hand when a change touches that behaviour; the file need not list a step for it.

#### Scenario: Coverage
- **WHEN** a change is evaluated
- **THEN** each of its scenarios maps to an automated test, a project check command, or a verification by hand or review

#### Scenario: Cited step not listed
- **WHEN** a scenario cites a manual step that `docs/manual-steps.md` does not list
- **THEN** the scenario still holds, and is verified from its own WHEN and THEN

### Requirement: E2E server on a free port
The e2e run SHALL pick a free TCP port at the start of every run, start the production app on it and point the tests' `baseURL` to it. It SHALL NOT depend on a fixed port, so a busy port or a second e2e run at the same time (for example in another worktree) does not make the run fail. The port SHALL be chosen once per run: the server and all test workers use the same one.

#### Scenario: Former fixed port is busy
- **GIVEN** another process is listening on port 4179
- **WHEN** `npm run test:e2e` is run
- **THEN** the suite passes

#### Scenario: Two runs at the same time
- **GIVEN** the project is checked out in two worktrees
- **WHEN** `npm run test:e2e` is started in both at the same time
- **THEN** both runs pass, each against its own server

#### Scenario: Server and tests agree on the port
- **WHEN** a test reads `baseURL` and requests `/`
- **THEN** the request reaches the server started by the run and answers HTTP 200, in every test worker

### Requirement: Unit suite reliable under load
A unit test that spawns a child process SHALL run a locally installed binary directly, not through `npx`, and SHALL set a timeout that covers the process running under full-suite CPU contention, so the result does not depend on the machine load.

#### Scenario: Migration generation test under load
- **WHEN** `npm run test:unit` is run repeatedly on a loaded machine, so that the test "creates a table added to a schema through a generated migration" takes longer than 5 s
- **THEN** the test passes in every run

#### Scenario: Schema agreement test under load
- **WHEN** `npm run test:unit` is run repeatedly on a loaded machine, so that the test "agrees with the schema: generate creates no file" takes longer than 5 s
- **THEN** the test passes in every run

#### Scenario: Local binary
- **WHEN** the tests "creates a table added to a schema through a generated migration" and "agrees with the schema: generate creates no file" run `drizzle-kit generate`
- **THEN** they run `node_modules/.bin/drizzle-kit` and `npx` is not spawned

### Requirement: End-to-end test setup
End-to-end tests SHALL live in `tests/e2e/`: those run by `test:e2e` use Playwright as a test runner without opening a browser (HTTP requests, starting the server, migrations, the built bundle); those in `tests/e2e/browser/` are run by `test:browser`. Both SHALL run against the production build, served by `vite preview` after `npm run data:update`, on a separate throw-away database.

#### Scenario: E2E without browsers
- **WHEN** `npm run test:e2e` is run on a machine where no Playwright browser is installed
- **THEN** the suite passes without downloading or launching any browser, and `data/d1` is not created or modified

#### Scenario: Tests in their folder
- **WHEN** the repository's files are read
- **THEN** every `*.spec.ts` file is in `tests/e2e/`, the end-to-end suites run the tests of that folder, and there is no `e2e/` folder at the root

#### Scenario: Tests type-checked
- **WHEN** a file of `tests/e2e/`, `tests/e2e/browser/` included, has a type error and `npm run check` is run
- **THEN** it exits non-zero and reports that file

### Requirement: End-to-end test coverage
The end-to-end suite run by `test:e2e` SHALL cover the home page, the manifest and icons, the script that removes the old service worker, the server start-up (binding, database creation, failing migration) and the client bundle, without a browser. What happens in a browser is covered by the capability `browser-tests`.

#### Scenario: Initial suite
- **WHEN** the files run by `test:e2e` are read
- **THEN** they cover the home page, the manifest and icons, that script, the server start-up (binding, database creation, failing migration) and the client bundle, and none opens a browser

### Requirement: Server tests independent of the shell
The end-to-end tests of the server SHALL give the same result whether or not the shell that runs them sets `CI` or disables Node's compile cache.

#### Scenario: Coloured output
- **WHEN** `tests/e2e/server.spec.ts` is run with `CI=1` on a machine with a network address
- **THEN** the test of `--host 0.0.0.0` passes: it finds `http://<address>:<port>` in the server's output

#### Scenario: Compile cache enabled
- **WHEN** `tests/e2e/server.spec.ts` is run with `NODE_DISABLE_COMPILE_CACHE` unset
- **THEN** the test that requires the home and temporary folders to stay empty passes

### Requirement: No test reads Markdown
No unit or end-to-end test SHALL read a Markdown file of the repository, so that editing documentation alone never makes a test fail.

#### Scenario: Documentation edited
- **WHEN** the content of any `*.md` file outside `openspec/` is replaced and `npm run test:unit` is run
- **THEN** its result is the same as before

#### Scenario: No read in the tests
- **WHEN** the test files and their helpers in `src/` and `tests/` are searched for `.md`
- **THEN** none reads a file with that extension

### Requirement: Test runs delete their temporary folder
Every run of `test:unit`, `test:e2e` or `test:browser` SHALL create the temporary folders of its tests and their helpers inside one folder of its own under `.cache/test/`, and SHALL delete it at the end, passed or failed. It SHALL NOT delete or change anything else in `.cache/test/`. Not covered: a killed run, and folders the code under test creates and removes itself (the `d1-` ones of `openLocalDb()`, `src/lib/server/db/local.ts`).

#### Scenario: Passing run
- **WHEN** `npm run test:unit`, or `npm run test:e2e`, passes
- **THEN** `.cache/test/` holds the same entries as before the run

#### Scenario: Failing run
- **WHEN** a test that has created a temporary folder fails
- **THEN** after the run `.cache/test/` holds the same entries as before it

#### Scenario: Parallel run
- **WHEN** a run ends while `.cache/test/` holds the folder of another run that is still going
- **THEN** that folder and its files are still there

