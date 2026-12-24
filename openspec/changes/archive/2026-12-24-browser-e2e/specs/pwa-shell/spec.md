# Spec Delta

## MODIFIED Requirements

### Requirement: Stub service worker
The app SHALL register a service worker in the production build. The service worker SHALL only handle its own install and activate lifecycle (taking control of open pages) and SHALL NOT cache anything or alter any response.

#### Scenario: Worker script served
- **WHEN** `GET /service-worker.js` is requested on the production build, over HTTP
- **THEN** it answers HTTP 200 with a JavaScript content type

#### Scenario: Registered and active (manual)
- **WHEN** `/` is loaded in a browser on the production build, waits for the service worker to be ready and is reloaded
- **THEN** a service worker is registered, activated and controlling the page, and the page content is unchanged; this is a manual step in `docs/manual-steps.md`

#### Scenario: No interference (manual)
- **WHEN** the service worker is active and `/` is requested again
- **THEN** the response comes from the server, with the same content as before; manual step as above

### Requirement: Installable on desktop
The app SHALL meet the browser installability criteria on `http://localhost` in Chromium: valid manifest, icons, registered service worker. This is verified manually, not by an automated test.

#### Scenario: Installability check (manual)
- **WHEN** the production build is opened on `http://localhost` in Chromium (or another Chromium-based browser)
- **THEN** the browser offers to install the app and installing it opens the app in its own window; manual step in `docs/manual-steps.md`
