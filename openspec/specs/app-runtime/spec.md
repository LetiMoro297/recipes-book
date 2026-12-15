# app-runtime Specification

## Purpose
Defines how the recipes book is built and run: a single-user web app served by a Node server on the owner's own machine, with no login.
## Requirements
### Requirement: Production build served by a Node server
The system SHALL build into a standalone Node server and start it with npm scripts. The server SHALL serve the site home page, titled "Ricettario collaborativo".

#### Scenario: Build and start
- **WHEN** `npm run build` and then `npm start` are run on a clean install with `PORT` set to a free port
- **THEN** `GET /` on that port answers HTTP 200 with an HTML page whose `<title>` contains "Ricettario collaborativo"

#### Scenario: Unknown route
- **WHEN** a request is made for a path that does not exist
- **THEN** the server answers HTTP 404

### Requirement: Loopback-only by default
The server SHALL listen only on the loopback interface unless the `HOST` environment variable says otherwise, because the app has no authentication.

#### Scenario: Default binding
- **WHEN** `npm start` is run without `HOST` set
- **THEN** the server accepts connections on `127.0.0.1` and does not accept them on the machine's non-loopback addresses

#### Scenario: Explicit host
- **WHEN** `npm start` is run with `HOST=0.0.0.0`
- **THEN** the listening address reported by the server at start-up is `0.0.0.0` (all interfaces), checked from that report and without any inbound connection from the network

### Requirement: Single user, no login
The system SHALL NOT require any login, account or session to use any page.

#### Scenario: Anonymous access
- **WHEN** a client with no cookies or credentials requests `/`
- **THEN** it receives the home page directly, with no redirect to a login page

### Requirement: Site command
`npm run site [browser]` SHALL show the site of the current checkout in a browser, in this order: (1) bring the data up to date as `npm start` does (migrations, then content import; a failing migration stops the command, import errors are printed and the command goes on with the previous data); (2) build; (3) start the server, with the same `HOST` (default `127.0.0.1`) and `PORT` (default 3000) as `npm start`; (4) once the server answers `GET /` with HTTP 200, open the site, and never before. The browser is the optional first argument, written without `--`, matched ignoring case against: `chrome` (the default when no argument is given), `firefox`, `safari`, `edge`, `brave`. A name that is not in the list, or a browser that is not installed, SHALL give a warning naming it, and the site SHALL then open in the system default browser. The address opened is `http://localhost:<PORT>`, or `http://<HOST>:<PORT>` when `HOST` is set to something other than a wildcard address. The command stays running with the server until it is stopped (Ctrl+C stops the server too) and exits with the server's exit code if the server ends. If the port is already in use, or the server exits or does not answer within 30 seconds, the command SHALL report it, stop the server and exit non-zero without opening the browser. Where the macOS `open` command is not available, the command SHALL warn, print the address and keep the server running.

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

#### Scenario: Opened only once the server answers
- **WHEN** the fake `open` records, at the moment it is called, whether `GET /` on the site's port answers 200
- **THEN** the record says it did

#### Scenario: Address from HOST
- **WHEN** it is run with `HOST=127.0.0.1` and a free `PORT`
- **THEN** `open` is called with `http://127.0.0.1:<PORT>`

#### Scenario: Port already in use
- **WHEN** another process is listening on the `PORT` given
- **THEN** the command exits non-zero with a message naming the port, and `open` is never called

#### Scenario: Stopping
- **WHEN** the running command receives SIGINT
- **THEN** the server stops answering and the command exits

#### Scenario: Whole chain
- **WHEN** `npm run site firefox` is run in a checkout with valid content
- **THEN** it imports the content, builds, starts the server and opens `http://localhost:3000` in Firefox only after the server answers (manual step, README)

