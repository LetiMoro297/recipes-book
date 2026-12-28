# Spec Delta

## ADDED Requirements

### Requirement: No service worker
The app SHALL NOT register a service worker.

#### Scenario: No registration
- **WHEN** `GET /` is requested on the production build
- **THEN** the page and the scripts it loads register no service worker

### Requirement: Old service worker removed
`GET /service-worker.js` SHALL answer, also without a session, with a script that only removes its own registration: it takes over at once, unregisters, and handles no request. A browser that registered the earlier worker thereby drops it after a visit, with nothing for the user to do.

#### Scenario: Script served
- **WHEN** `GET /service-worker.js` is requested on the production build, without a session
- **THEN** it answers HTTP 200 with a JavaScript content type

#### Scenario: Script behaviour
- **WHEN** the script is run with a stand-in for the worker's global scope and its `install` and `activate` events are fired
- **THEN** it skips waiting, unregisters its registration, and listens to no `fetch` event

#### Scenario: Browser with the old worker (manual)
- **WHEN** a browser where the earlier worker is registered opens the site, and later opens it again
- **THEN** no service worker is registered for the site

## MODIFIED Requirements

### Requirement: Installable on desktop
The app SHALL meet the browser installability criteria on `http://localhost` in Chromium: valid manifest and icons. This is verified manually, not by an automated test.

#### Scenario: Installability check (manual)
- **WHEN** the production build is opened on `http://localhost` in Chromium (or another Chromium-based browser)
- **THEN** the browser offers to install the app and installing it opens the app in its own window; manual step in `docs/manual-steps.md`

## REMOVED Requirements

### Requirement: Stub service worker
**Reason**: The worker does nothing and installing the app no longer needs it.
**Migration**: "Old service worker removed" makes browsers drop it.
