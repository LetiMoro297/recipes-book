## MODIFIED Requirements

### Requirement: Production build served by the Workers runtime
The system SHALL build into a Cloudflare Worker, and `vite preview` SHALL serve that build on the owner's computer in the Workers runtime, on the database brought up to date by `npm run data:update`. No npm script SHALL publish the site or need a Cloudflare account.

#### Scenario: Build and start
- **WHEN** `npm run build`, `npm run data:update` and `npx vite preview` with a free `--port` are run on a clean install, with no `.env`
- **THEN** `GET /accesso` on that port answers HTTP 200 with an HTML page whose `<title>` contains "Ricettario collaborativo"

#### Scenario: Same pages as before
- **WHEN** the synthetic data is loaded and a signed-in user requests `/schedario`, `/ingredienti`, the page of every recipe and the page of every ingredient on the production build
- **THEN** each answers HTTP 200, and `/schedario` and `/ingredienti` list every recipe and every ingredient of `tests/fixtures/content/`

#### Scenario: Unknown route
- **WHEN** a signed-in user requests a path that does not exist
- **THEN** the server answers HTTP 404

#### Scenario: Nothing is published
- **WHEN** the scripts of `package.json` are read
- **THEN** none deploys, logs in to Cloudflare or uses a remote database

### Requirement: Local run
`npm run dev` SHALL be the npm script that runs the site locally, at `http://localhost:3000`, the address registered with Google; if the port is taken it SHALL fail rather than use another. `package.json` SHALL have no `start`, `site`, `content:add` or `content:import` script.

#### Scenario: Address
- **WHEN** `npm run dev` is run with no argument and port 3000 free
- **THEN** `GET http://localhost:3000/accesso` answers HTTP 200

#### Scenario: Removed commands
- **WHEN** `package.json` and `scripts/` are read
- **THEN** there is no `start`, `site`, `content:add` or `content:import` script, and no `scripts/site.ts` or `scripts/add-content.ts`
