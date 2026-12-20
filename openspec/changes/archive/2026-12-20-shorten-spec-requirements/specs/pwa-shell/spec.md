## REMOVED Requirements

### Requirement: App icons
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: App icon drawing
The three icons of the manifest (`/icons/icon-192.png`, `/icons/icon-512.png`, `/icons/icon-maskable-512.png`) SHALL show the closed recipe chest, very stylised: the outline of the chest, a domed lid and at most one rose, with no text. Their colours SHALL come from the approved home drawings (`src/lib/assets/home/`) on the paper colour of the site (`#fbf3e2`, the manifest's `background_color`).

#### Scenario: Every icon draws something
- **WHEN** the central 40% of each icon is compared with its corner colour
- **THEN** at least a quarter of its pixels differ from that colour (the chest is there, not a blank or a placeholder disc)

#### Scenario: Icons look like the chest (manual)
- **WHEN** the three icons, the maskable one also under a circular mask, and the 192 one at about 48 px are opened in an image viewer
- **THEN** they read as the closed wooden chest with a domed lid, in the colours of the home drawings, with nothing cut by the mask; the human approves them before the merge, and the installed app shows the same icon (README, "Install as a PWA")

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
