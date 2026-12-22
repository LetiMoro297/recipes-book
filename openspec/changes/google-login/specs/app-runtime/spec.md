## REMOVED Requirements

### Requirement: Single user, no login
**Reason**: The site is now closed: only invited people, with their Google account, can use it (ADR 0006).
**Migration**: See the capability `site-access`.

## MODIFIED Requirements

### Requirement: Loopback-only by default
The server SHALL listen only on the loopback interface unless the `HOST` environment variable says otherwise, because the local server also exposes Cloudflare's local explorer, which reads and changes the database without a login.

#### Scenario: Default binding
- **WHEN** `npm start` is run without `HOST` set
- **THEN** the server accepts connections on `127.0.0.1` and does not accept them on the machine's non-loopback addresses

#### Scenario: Explicit host
- **WHEN** `npm start` is run with `HOST=0.0.0.0` on a machine with a network address
- **THEN** the start-up report of the server lists a network address with the port, checked from that report and without any inbound connection from the network

#### Scenario: Port already in use
- **WHEN** `npm start` is run with a `PORT` on which another process is listening
- **THEN** it exits non-zero and does not serve on another port

### Requirement: Site command sequence
`npm run site [browser]` SHALL show the site of the current checkout in a browser, in this order: (1) bring the data up to date as `npm start` does; (2) build; (3) start the server, with the same `HOST` (default `127.0.0.1`) and `PORT` (default 3000) as `npm start`; (4) once `GET /`, following redirects, answers HTTP 200, open the site, and never before.

#### Scenario: Opened only once the server answers
- **WHEN** the fake `open` records, at the moment it is called, whether `GET /` on the site's port, following redirects, answers 200
- **THEN** the record says it did

#### Scenario: Whole chain
- **WHEN** `npm run site firefox` is run in a checkout with valid content
- **THEN** it imports the content, builds, starts the server and opens `http://localhost:3000` in Firefox only after the server answers (manual step in `docs/manual-steps.md`)

### Requirement: Production build served by the Workers runtime
The system SHALL build into a Cloudflare Worker, and `npm start` SHALL serve that build on the owner's computer in the Workers runtime. No npm script SHALL publish the site or need a Cloudflare account.

#### Scenario: Build and start
- **WHEN** `npm run build` and then `npm start` are run on a clean install, with no `.env`, with `PORT` set to a free port
- **THEN** `GET /accesso` on that port answers HTTP 200 with an HTML page whose `<title>` contains "Ricettario collaborativo"

#### Scenario: Same pages as before
- **WHEN** the repository's content is loaded and a signed-in user requests `/schedario`, `/ingredienti`, the page of every recipe and the page of every ingredient on the production build
- **THEN** each answers HTTP 200, and `/schedario` and `/ingredienti` list every recipe and every ingredient of `content/`

#### Scenario: Unknown route
- **WHEN** a signed-in user requests a path that does not exist
- **THEN** the server answers HTTP 404

#### Scenario: Nothing is published
- **WHEN** the scripts of `package.json` are read
- **THEN** none deploys, logs in to Cloudflare or uses a remote database
