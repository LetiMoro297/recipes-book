# pwa-shell Specification

## Purpose
Makes the app a Progressive Web App that can be installed from a desktop browser on localhost. Offline behaviour and iPhone support are left to later changes.
## Requirements
### Requirement: Web app manifest
The app SHALL serve a valid web app manifest, linked from every page, with a name, a short name, `start_url`, `display: standalone`, theme and background colors, and icons of 192x192 and 512x512 pixels (the 512 one also usable as maskable).

#### Scenario: Manifest linked and served
- **WHEN** `GET /` is requested and the target of its `<link rel="manifest">` is then requested, both over HTTP
- **THEN** the page contains the manifest link and the target answers HTTP 200 with valid JSON containing the fields above

#### Scenario: Icons reachable
- **WHEN** each icon listed in the manifest is requested
- **THEN** it answers HTTP 200 with an image content type and its real size matches the declared size

### Requirement: Stub service worker
The app SHALL register a service worker in the production build. The service worker SHALL only handle its own install and activate lifecycle (taking control of open pages) and SHALL NOT cache anything or alter any response.

#### Scenario: Worker script served
- **WHEN** `GET /service-worker.js` is requested on the production build, over HTTP
- **THEN** it answers HTTP 200 with a JavaScript content type

#### Scenario: Registered and active (manual)
- **WHEN** `/` is loaded in a browser on the production build, waits for the service worker to be ready and is reloaded
- **THEN** a service worker is registered, activated and controlling the page, and the page content is unchanged; this is a manual step in `README.md` until browser tests run in CI

#### Scenario: No interference (manual)
- **WHEN** the service worker is active and `/` is requested again
- **THEN** the response comes from the server, with the same content as before; manual step as above

### Requirement: Installable on desktop
The app SHALL meet the browser installability criteria on `http://localhost` in Chromium: valid manifest, icons, registered service worker. This is verified manually, not by an automated test.

#### Scenario: Installability check (manual)
- **WHEN** the production build is opened on `http://localhost` in Chromium (or another Chromium-based browser)
- **THEN** the browser offers to install the app and installing it opens the app in its own window; manual step in `README.md` until browser tests run in CI

