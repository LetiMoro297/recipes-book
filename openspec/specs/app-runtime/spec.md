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

