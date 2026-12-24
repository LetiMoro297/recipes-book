# Spec Delta

## MODIFIED Requirements

### Requirement: Check commands
The project SHALL provide these npm scripts, each exiting 0 when the check passes and non-zero otherwise: `lint` (ESLint), `format:check` (Prettier, check only), `check` (`svelte-check` type check), `test:unit` (Vitest, single run), `test:e2e` (Playwright as a test runner, no browser), `test:browser` (Playwright in Chromium and WebKit). A `format` script SHALL rewrite files with Prettier.

#### Scenario: All checks pass
- **GIVEN** the browsers are installed with `npm run browsers:install`
- **WHEN** `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`, `npm run test:e2e` and `npm run test:browser` are run on the repository, in CI or locally (where `test:browser` runs outside the agents' sandbox, by the human or at their request)
- **THEN** all six exit with code 0

#### Scenario: Violations are detected
- **WHEN** a file is changed to contain a lint error, or an unformatted line, or a type error
- **THEN** respectively `npm run lint`, `npm run format:check` and `npm run check` exit with a non-zero code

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
The end-to-end suite run by `test:e2e` SHALL cover the home page, the manifest and icons, the service worker script, the server start-up (binding, database creation, failing migration) and the client bundle, without a browser. What happens in a browser is covered by the capability `browser-tests`.

#### Scenario: Initial suite
- **WHEN** the files run by `test:e2e` are read
- **THEN** they cover the home page, the manifest and icons, the service worker script, the server start-up (binding, database creation, failing migration) and the client bundle, and none opens a browser
