## MODIFIED Requirements

### Requirement: Production build served by a Node server
The system SHALL build into a standalone Node server and start it with npm scripts. The server SHALL serve the site home page, titled "Ricettario collaborativo".

#### Scenario: Build and start
- **WHEN** `npm run build` and then `npm start` are run on a clean install with `PORT` set to a free port
- **THEN** `GET /` on that port answers HTTP 200 with an HTML page whose `<title>` contains "Ricettario collaborativo"

#### Scenario: Unknown route
- **WHEN** a request is made for a path that does not exist
- **THEN** the server answers HTTP 404
