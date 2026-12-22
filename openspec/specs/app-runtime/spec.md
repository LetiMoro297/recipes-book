# app-runtime Specification

## Purpose
Defines how the recipes book is built and run: a web app built for Cloudflare Workers, served for now only on the owner's own machine, in the local Workers runtime, with no login.
## Requirements
### Requirement: Loopback-only by default
The server SHALL listen only on the loopback interface unless the `HOST` environment variable says otherwise, because the app has no authentication.

#### Scenario: Default binding
- **WHEN** `npm start` is run without `HOST` set
- **THEN** the server accepts connections on `127.0.0.1` and does not accept them on the machine's non-loopback addresses

#### Scenario: Explicit host
- **WHEN** `npm start` is run with `HOST=0.0.0.0` on a machine with a network address
- **THEN** the start-up report of the server lists a network address with the port, checked from that report and without any inbound connection from the network

#### Scenario: Port already in use
- **WHEN** `npm start` is run with a `PORT` on which another process is listening
- **THEN** it exits non-zero and does not serve on another port

### Requirement: Single user, no login
The system SHALL NOT require any login, account or session to use any page.

#### Scenario: Anonymous access
- **WHEN** a client with no cookies or credentials requests `/`
- **THEN** it receives the home page directly, with no redirect to a login page

### Requirement: Site command sequence
`npm run site [browser]` SHALL show the site of the current checkout in a browser, in this order: (1) bring the data up to date as `npm start` does; (2) build; (3) start the server, with the same `HOST` (default `127.0.0.1`) and `PORT` (default 3000) as `npm start`; (4) once the server answers `GET /` with HTTP 200, open the site, and never before.

#### Scenario: Opened only once the server answers
- **WHEN** the fake `open` records, at the moment it is called, whether `GET /` on the site's port answers 200
- **THEN** the record says it did

#### Scenario: Whole chain
- **WHEN** `npm run site firefox` is run in a checkout with valid content
- **THEN** it imports the content, builds, starts the server and opens `http://localhost:3000` in Firefox only after the server answers (manual step in `docs/manual-steps.md`)

### Requirement: Site command data update
In step (1), `npm run site` SHALL run the migrations, then the content import. A failing migration SHALL stop the command; import errors SHALL be printed and the command SHALL go on, with the database still without content.

#### Scenario: Failing migration stops the command
- **WHEN** `npm run site` is run and a migration fails
- **THEN** the command stops with a non-zero exit code, without building, starting the server or opening a browser

#### Scenario: Import errors do not stop the command
- **WHEN** `npm run site` is run on an empty database and the content import reports errors
- **THEN** the errors are printed and the command goes on to build, start the server and open the site, which shows no recipe

### Requirement: Site command browser
The browser SHALL be the optional first argument of `npm run site`, written without `--` and matched ignoring case against: `chrome` (the default when no argument is given), `firefox`, `safari`, `edge`, `brave`. A name that is not in the list, or a browser that is not installed, SHALL give a warning naming it, and the site SHALL then open in the system default browser.

#### Scenario: Default browser
- **WHEN** `node scripts/site.ts` is run with no argument on a built site, a free `PORT`, a throw-away `D1_STATE_PATH` and a fake `open` command first on `PATH`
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

### Requirement: Production build served by the Workers runtime
The system SHALL build into a Cloudflare Worker, and `npm start` SHALL serve that build on the owner's computer in the Workers runtime. No npm script SHALL publish the site or need a Cloudflare account.

#### Scenario: Build and start
- **WHEN** `npm run build` and then `npm start` are run on a clean install with `PORT` set to a free port
- **THEN** `GET /` on that port answers HTTP 200 with an HTML page whose `<title>` contains "Ricettario collaborativo"

#### Scenario: Same pages as before
- **WHEN** the repository's content is loaded and `/schedario`, `/ingredienti`, the page of every recipe and the page of every ingredient are requested on the production build
- **THEN** each answers HTTP 200, and `/schedario` and `/ingredienti` list every recipe and every ingredient of `content/`

#### Scenario: Unknown route
- **WHEN** a request is made for a path that does not exist
- **THEN** the server answers HTTP 404

#### Scenario: Nothing is published
- **WHEN** the scripts of `package.json` are read
- **THEN** none deploys, logs in to Cloudflare or uses a remote database

