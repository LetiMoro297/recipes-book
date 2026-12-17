## Why

The app icons (192, 512, maskable 512) are still placeholders: a white disc on green. The home now shows the human's wooden chest, so the installed app should look like it too.

## What Changes

- The three icons show the closed chest, very stylised: chest outline, domed lid, at most one rose, no text. Colours come from the approved drawings in `src/lib/assets/home/` (wood browns, brass, rose, leaf green) on the paper colour of the site.
- The chest is drawn by the agent as one simple SVG kept in the repository, and rendered with `sharp` (already a dev dependency) to three small PNG files in `static/icons/`, as indexed colour. The rendering is reproducible: `npm run icons:render`.
- The maskable icon keeps the chest inside the safe zone (the central circle of 80% of the side), on a full-bleed paper background.
- Before the merge the human approves a preview of the icons made by the Generator (plain, with a circular mask, and at a small size).
- `README.md` explains how to redraw the icons and what to look at in the manual install step.

Out of scope: the manifest file (names, colours, paths and sizes stay as they are), the service worker, the favicon and any other icon, the home artwork, offline and iPhone support.

## Dependencies

`home-box-artwork` (already integrated and archived): provides the approved drawings the colours come from and `sharp` as a dev dependency.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `pwa-shell`: new requirement "App icons" (look, format, safe zone, reproducible rendering). "Web app manifest" is unchanged.

## Impact

- Changed: the three PNG files in `static/icons/`, `package.json` (npm script `icons:render`), `README.md`.
- New: the SVG source and the render script in `scripts/`, a unit test of the icon files.
- No new dependency (`sharp` is already a dev dependency, used only by scripts and by this test, never shipped). No new ADR: no business decision beyond the look chosen by the human, which the spec records.
