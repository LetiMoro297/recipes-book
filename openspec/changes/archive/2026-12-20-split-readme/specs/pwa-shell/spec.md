## MODIFIED Requirements

### Requirement: Stub service worker
The app SHALL register a service worker in the production build. The service worker SHALL only handle its own install and activate lifecycle (taking control of open pages) and SHALL NOT cache anything or alter any response.

#### Scenario: Worker script served
- **WHEN** `GET /service-worker.js` is requested on the production build, over HTTP
- **THEN** it answers HTTP 200 with a JavaScript content type

#### Scenario: Registered and active (manual)
- **WHEN** `/` is loaded in a browser on the production build, waits for the service worker to be ready and is reloaded
- **THEN** a service worker is registered, activated and controlling the page, and the page content is unchanged; this is a manual step in `docs/manual-steps.md` until browser tests run in CI

#### Scenario: No interference (manual)
- **WHEN** the service worker is active and `/` is requested again
- **THEN** the response comes from the server, with the same content as before; manual step as above

### Requirement: Installable on desktop
The app SHALL meet the browser installability criteria on `http://localhost` in Chromium: valid manifest, icons, registered service worker. This is verified manually, not by an automated test.

#### Scenario: Installability check (manual)
- **WHEN** the production build is opened on `http://localhost` in Chromium (or another Chromium-based browser)
- **THEN** the browser offers to install the app and installing it opens the app in its own window; manual step in `docs/manual-steps.md` until browser tests run in CI

### Requirement: App icon drawing
The three icons of the manifest (`/icons/icon-192.png`, `/icons/icon-512.png`, `/icons/icon-maskable-512.png`) SHALL show the closed recipe chest, very stylised: the outline of the chest, a domed lid and at most one rose, with no text. Their colours SHALL come from the approved home drawings (`src/lib/assets/home/`) on the paper colour of the site (`#fbf3e2`, the manifest's `background_color`).

#### Scenario: Every icon draws something
- **WHEN** the central 40% of each icon is compared with its corner colour
- **THEN** at least a quarter of its pixels differ from that colour (the chest is there, not a blank or a placeholder disc)

#### Scenario: Icons look like the chest (manual)
- **WHEN** the three icons, the maskable one also under a circular mask, and the 192 one at about 48 px are opened in an image viewer
- **THEN** they read as the closed wooden chest with a domed lid, in the colours of the home drawings, with nothing cut by the mask; the human approves them before the merge, and the installed app shows the same icon (`docs/manual-steps.md`, "Install as a PWA")
