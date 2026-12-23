# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Production build served by a Node server
**Reason**: The site runs on Cloudflare Workers (ADR 0004).
**Migration**: See "Production build served by the Workers runtime". The commands keep their names.

### Requirement: Request size limit
**Reason**: `BODY_SIZE_LIMIT` was a setting of the Node server, and no request carries photos while adding is suspended.
**Migration**: None; `cloud-add` sets the limits of its uploads.
