# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Spec scenarios covered by tests
Each scenario that can be automated without reading Markdown SHALL be covered by at least one unit or e2e test. The others are verified by hand or by review. A scenario citing a manual step in `docs/manual-steps.md` is verified by hand when a change touches that behaviour; the file need not list a step for it.

#### Scenario: Coverage
- **WHEN** a change is evaluated
- **THEN** each of its scenarios maps to an automated test, a project check command, or a verification by hand or review

#### Scenario: Cited step not listed
- **WHEN** a scenario cites a manual step that `docs/manual-steps.md` does not list
- **THEN** the scenario still holds, and is verified from its own WHEN and THEN

### Requirement: End-to-end test coverage
The end-to-end suite run by `test:e2e` SHALL cover the home page, the manifest and icons, the script that removes the old service worker, the server start-up (binding, database creation, failing migration) and the client bundle, without a browser. What happens in a browser is covered by the capability `browser-tests`.

#### Scenario: Initial suite
- **WHEN** the files run by `test:e2e` are read
- **THEN** they cover the home page, the manifest and icons, that script, the server start-up (binding, database creation, failing migration) and the client bundle, and none opens a browser
