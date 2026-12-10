## ADDED Requirements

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
