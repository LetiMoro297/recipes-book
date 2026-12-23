## ADDED Requirements

### Requirement: Local run
`npm run dev` SHALL be the npm script that runs the site locally, at `http://localhost:3000`, the address registered with Google; if the port is taken it SHALL fail rather than use another. `package.json` SHALL have no `start`, `site` or `content:add` script, and SHALL keep `content:import`.

#### Scenario: Address
- **WHEN** `npm run dev` is run with no argument and port 3000 free
- **THEN** `GET http://localhost:3000/accesso` answers HTTP 200

#### Scenario: Removed commands
- **WHEN** `package.json` and `scripts/` are read
- **THEN** there is no `start`, `site` or `content:add` script, no `scripts/site.ts` or `scripts/add-content.ts`, and `content:import` is there

## MODIFIED Requirements

### Requirement: Loopback-only by default
The local servers, `npm run dev` and `vite preview`, SHALL listen only on the loopback interface unless `--host` says otherwise, because they also expose Cloudflare's local explorer, which reads and changes the database without a login.

#### Scenario: Default binding
- **WHEN** `npm run dev` is run without `--host`
- **THEN** the server accepts connections on `localhost` and does not accept them on the machine's non-loopback addresses

#### Scenario: Explicit host
- **WHEN** `npm run dev -- --host 0.0.0.0` is run on a machine with a network address
- **THEN** the start-up report of the server lists a network address with the port, checked from that report and without any inbound connection from the network

#### Scenario: Port already in use
- **WHEN** `npm run dev` is run with a `--port` on which another process is listening
- **THEN** it exits non-zero and does not serve on another port

### Requirement: Production build served by the Workers runtime
The system SHALL build into a Cloudflare Worker, and `vite preview` SHALL serve that build on the owner's computer in the Workers runtime, on the database brought up to date by `npm run data:update`. No npm script SHALL publish the site or need a Cloudflare account.

#### Scenario: Build and start
- **WHEN** `npm run build`, `npm run data:update` and `npx vite preview` with a free `--port` are run on a clean install, with no `.env`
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

## REMOVED Requirements

### Requirement: Site command sequence
**Reason**: `npm run site` is removed.
**Migration**: run `npm run dev` and open `http://localhost:3000`.

### Requirement: Site command data update
**Reason**: `npm run site` is removed.
**Migration**: run `npm run dev` and open `http://localhost:3000`.

### Requirement: Site command browser
**Reason**: `npm run site` is removed.
**Migration**: run `npm run dev` and open `http://localhost:3000`.

### Requirement: Site command address
**Reason**: `npm run site` is removed.
**Migration**: run `npm run dev` and open `http://localhost:3000`.

### Requirement: Site command without open
**Reason**: `npm run site` is removed.
**Migration**: run `npm run dev` and open `http://localhost:3000`.

### Requirement: Site command lifetime
**Reason**: `npm run site` is removed.
**Migration**: run `npm run dev` and open `http://localhost:3000`.

### Requirement: Site command failures
**Reason**: `npm run site` is removed.
**Migration**: run `npm run dev` and open `http://localhost:3000`.
