## ADDED Requirements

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
