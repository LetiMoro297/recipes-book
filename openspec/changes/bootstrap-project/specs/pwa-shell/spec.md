## Purpose

Makes the app a Progressive Web App that can be installed from a desktop browser on localhost. Offline behaviour and iPhone support are left to later changes.

## ADDED Requirements

### Requirement: Web app manifest
The app SHALL serve a valid web app manifest, linked from every page, with a name, a short name, `start_url`, `display: standalone`, theme and background colors, and icons of 192x192 and 512x512 pixels (the 512 one also usable as maskable).

#### Scenario: Manifest linked and served
- **WHEN** `/` is loaded in a browser
- **THEN** the page has a `<link rel="manifest">` whose target answers HTTP 200 with valid JSON containing the fields above

#### Scenario: Icons reachable
- **WHEN** each icon listed in the manifest is requested
- **THEN** it answers HTTP 200 with an image content type and its real size matches the declared size

### Requirement: Stub service worker
The app SHALL register a service worker in the production build. The service worker SHALL only handle its own install and activate lifecycle (taking control of open pages) and SHALL NOT cache anything or alter any response.

#### Scenario: Registered and active
- **WHEN** `/` is loaded in the production build and the page waits for the service worker to be ready
- **THEN** a service worker is registered, activated and controlling the page after a reload

#### Scenario: No interference
- **WHEN** the service worker is active and `/` is requested again
- **THEN** the response comes from the server, with the same content as before

### Requirement: Installable on desktop
The app SHALL meet the browser installability criteria on `http://localhost` in Chromium: valid manifest, icons, registered service worker.

#### Scenario: Installability check
- **WHEN** the production build is opened on `http://localhost` in Chromium and the browser's installability check is queried
- **THEN** it reports no installability error
