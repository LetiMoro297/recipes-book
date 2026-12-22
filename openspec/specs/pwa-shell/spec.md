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

### Requirement: App icon files
The icons SHALL be fully opaque, small PNG files (indexed colour, 8 bit, at most 20 KB each), rendered from one SVG source kept in the repository by a script that anyone can rerun.

#### Scenario: Files are small and opaque
- **WHEN** the three icon files are read
- **THEN** each is a PNG of the declared size (192x192, 512x512, 512x512), bit depth 8, colour type 3 (indexed) with no `tRNS` chunk, and at most 20 KB

#### Scenario: Rendering is reproducible
- **WHEN** `npm run icons:render` is run twice on a clean checkout
- **THEN** it rewrites the three icon files from the SVG source, with the sizes above, and the second run leaves them byte-identical to the first

### Requirement: Maskable icon safe zone
In the maskable icon the whole chest SHALL lie inside the safe zone, the central circle whose diameter is 80% of the side, and everything outside that circle SHALL be the plain paper colour.

#### Scenario: Maskable chest inside the safe zone
- **WHEN** the pixels of `icon-maskable-512.png` farther than 205 px from its centre are read
- **THEN** they all have the same colour, equal to the colour of the corner pixel, and that colour is the paper colour `#fbf3e2` (each channel within 3)

