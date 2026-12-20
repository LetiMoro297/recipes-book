## REMOVED Requirements

### Requirement: Site command
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: Site command sequence
`npm run site [browser]` SHALL show the site of the current checkout in a browser, in this order: (1) bring the data up to date as `npm start` does; (2) build; (3) start the server, with the same `HOST` (default `127.0.0.1`) and `PORT` (default 3000) as `npm start`; (4) once the server answers `GET /` with HTTP 200, open the site, and never before.

#### Scenario: Opened only once the server answers
- **WHEN** the fake `open` records, at the moment it is called, whether `GET /` on the site's port answers 200
- **THEN** the record says it did

#### Scenario: Whole chain
- **WHEN** `npm run site firefox` is run in a checkout with valid content
- **THEN** it imports the content, builds, starts the server and opens `http://localhost:3000` in Firefox only after the server answers (manual step, README)

### Requirement: Site command data update
In step (1), `npm run site` SHALL run the migrations, then the content import. A failing migration SHALL stop the command; import errors SHALL be printed and the command SHALL go on with the previous data.

#### Scenario: Failing migration stops the command
- **WHEN** `npm run site` is run and a migration fails
- **THEN** the command stops with a non-zero exit code, without building, starting the server or opening a browser

#### Scenario: Import errors do not stop the command
- **WHEN** `npm run site` is run and the content import reports errors
- **THEN** the errors are printed and the command goes on to build, start the server and open the site with the previous data

### Requirement: Site command browser
The browser SHALL be the optional first argument of `npm run site`, written without `--` and matched ignoring case against: `chrome` (the default when no argument is given), `firefox`, `safari`, `edge`, `brave`. A name that is not in the list, or a browser that is not installed, SHALL give a warning naming it, and the site SHALL then open in the system default browser.

#### Scenario: Default browser
- **WHEN** `node scripts/site.ts` is run with no argument on a built site, a free `PORT`, a throw-away `DATABASE_PATH` and a fake `open` command first on `PATH`
- **THEN** `open` is called exactly once, with `-a`, `Google Chrome` and `http://localhost:<PORT>`, and no warning is printed

#### Scenario: Named browser
- **WHEN** the same is run with the argument `Firefox`
- **THEN** `open` is called once with `-a`, `Firefox` and `http://localhost:<PORT>`

#### Scenario: Unknown browser
- **WHEN** the same is run with the argument `netscape`
- **THEN** a warning on the standard error names `netscape` and lists the known browsers, and `open` is called once with only `http://localhost:<PORT>` (no `-a`)

#### Scenario: Browser not installed
- **WHEN** the same is run and the fake `open` exits non-zero when called with `-a`
- **THEN** a warning names the browser, `open` is then called with only `http://localhost:<PORT>`, and the server keeps answering

### Requirement: Site command address
The address opened by `npm run site` SHALL be `http://localhost:<PORT>`, or `http://<HOST>:<PORT>` when `HOST` is set to something other than a wildcard address.

#### Scenario: Address from HOST
- **WHEN** it is run with `HOST=127.0.0.1` and a free `PORT`
- **THEN** `open` is called with `http://127.0.0.1:<PORT>`

### Requirement: Site command without open
Where the macOS `open` command is not available, `npm run site` SHALL warn, print the address and keep the server running.

#### Scenario: No open command
- **WHEN** `npm run site` is run where the macOS `open` command is not available
- **THEN** a warning and the address are printed, no browser is opened and the server keeps running

### Requirement: Site command lifetime
`npm run site` SHALL stay running with the server until it is stopped (Ctrl+C stops the server too) and SHALL exit with the server's exit code if the server ends.

#### Scenario: Stopping
- **WHEN** the running command receives SIGINT
- **THEN** the server stops answering and the command exits

### Requirement: Site command failures
If the port is already in use, or the server exits or does not answer within 30 seconds, `npm run site` SHALL report it, stop the server and exit non-zero without opening the browser.

#### Scenario: Port already in use
- **WHEN** another process is listening on the `PORT` given
- **THEN** the command exits non-zero with a message naming the port, and `open` is never called
