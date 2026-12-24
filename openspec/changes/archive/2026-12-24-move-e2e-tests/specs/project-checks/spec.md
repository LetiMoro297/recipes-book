## MODIFIED Requirements

### Requirement: End-to-end test setup
End-to-end tests SHALL live in `tests/e2e/` and run with Playwright as a test runner, without opening a browser: HTTP requests, starting the server, migrations and the built bundle. They SHALL run against the production build, served by `vite preview` after `npm run data:update`, on a separate throw-away database.

#### Scenario: E2E without browsers
- **WHEN** `npm run test:e2e` is run on a machine where no Playwright browser is installed
- **THEN** the suite passes without downloading or launching any browser, and `data/d1` is not created or modified

#### Scenario: Tests in their folder
- **WHEN** the repository's files are read
- **THEN** every `*.spec.ts` file is in `tests/e2e/`, the end-to-end suite runs the tests of that folder, and there is no `e2e/` folder at the root

#### Scenario: Tests type-checked
- **WHEN** a file of `tests/e2e/` has a type error and `npm run check` is run
- **THEN** it exits non-zero and reports that file

### Requirement: Server tests independent of the shell
The end-to-end tests of the server SHALL give the same result whether or not the shell that runs them sets `CI` or disables Node's compile cache.

#### Scenario: Coloured output
- **WHEN** `tests/e2e/server.spec.ts` is run with `CI=1` on a machine with a network address
- **THEN** the test of `--host 0.0.0.0` passes: it finds `http://<address>:<port>` in the server's output

#### Scenario: Compile cache enabled
- **WHEN** `tests/e2e/server.spec.ts` is run with `NODE_DISABLE_COMPILE_CACHE` unset
- **THEN** the test that requires the home and temporary folders to stay empty passes
