## Context

- The manifest (`static/manifest.webmanifest`) already lists `/icons/icon-192.png`, `/icons/icon-512.png` and `/icons/icon-maskable-512.png`; the files in `static/icons/` are placeholders (white disc on green). Paths, sizes and `purpose` do not change, so neither does the manifest nor `e2e/pwa.spec.ts`.
- The approved drawings are in `src/lib/assets/home/` (`box-lid.png` shows the closed lid: wood browns, a brass clasp, roses, blue and green flowers). `sharp` is a dev dependency since `home-box-artwork`; `scripts/compress-home-box.ts` is the model for a script.
- The site's paper colour is `#fbf3e2` (`src/app.css`, manifest `background_color` and `theme_color`).

## Goals / Non-Goals

**Goals:**
- Icons that read as the closed chest at 48 px and at 512 px, in the colours of the drawings.
- A source and a script in the repository that reproduce the PNG files.

**Non-Goals:**
- Changing the manifest, the favicon, the theme colours, the home artwork.
- Redrawing the chest faithfully: it is a pictogram.

## Decisions

### One SVG source, one script

- The drawing is `scripts/app-icon.svg`: a 512 × 512 canvas, a paper-coloured background rectangle covering all of it, and the chest. Why `scripts/` and not `static/`: `static/` is served, and the source must not be.
- `scripts/render-app-icons.ts` (run by Node, which strips types, like the other scripts; npm script `icons:render`) renders the SVG with `sharp` to the three files in `static/icons/` (192 from the SVG at that size, not downscaled from the 512, so the edges stay crisp) and prints the size of each. No options.
- Output is `sharp(...).png({ palette: true, colours: 32, effort: 10 })`: indexed colour, 8 bit, no alpha, as the spec requires. A flat vector drawing needs few colours; the Generator raises the count only if banding shows in a gradient, within the 20 KB cap. The same input and the same `sharp` version give the same bytes; the Generator checks that two runs are identical.
- Alternatives: PNGs drawn by hand or exported from a graphics tool (not reproducible from the repository, which the human ruled out); a runtime-rendered icon (the manifest needs files).

### One drawing for all three icons

The chest is drawn once, entirely inside the maskable safe zone: a circle centred on the canvas with radius 40% of the side (204.8 px at 512), so the Generator keeps it within about 200 px of the centre. The same drawing is rendered at 192 and 512 for the "any" icons. Why: one source, no variants to keep in step. Cost: the "any" icons show the chest with the same generous margin, a little smaller than they could. If the human finds it too small, a tighter variant is a later change.

### What the drawing shows

A pictogram, not a copy of the artwork: a body in mid wood brown with a darker outline, a domed lid (a half ellipse or an arc over the body, lighter or darker wood than the body so the seam reads), a small brass clasp on the seam, and at most one rose on the lid (a few circles and arcs in the rose colour of the drawing, with a dark centre; no leaves are required, one or two green leaf shapes are allowed). No text, no gradients that need more than a few palette entries, no thin lines (they vanish at 48 px). The Generator samples the colours from `src/lib/assets/home/box-lid.png` (and `box.png`) and writes them as plain hex values in the SVG; the colours do not go into `src/app.css`.

Why the paper colour as background: it is the site's colour and the manifest's `background_color`, so the splash screen, the icon and the page agree. The chest's browns contrast with it.

### Checks as a unit test

`src/lib/app-icons.test.ts` reads the three files with `node:fs` for the PNG header and chunks (as `home-box.test.ts` does) and with `sharp` for the pixels (the safe zone and the "draws something" scenarios). It runs in the local checks. `sharp` is imported only by `scripts/` and by this test, never by `src/` code that is built, so it stays out of the build. The reproducibility scenario is checked by the Evaluator running the script twice; the look is judged by the human on the preview.

### Preview for the human

The Generator builds in `.cache/app-icon-box/` (git-ignored, inside the worktree) one PNG: the 512 icon, the maskable one, the maskable one under a circular mask, and the 192 one at 48 px, side by side on a neutral background, and names its absolute path in the hand-over. It is a task, not a spec scenario: a one-off decision. The preview script is throwaway, not committed.

## Risks / Trade-offs

- A palette of 32 colours may band or fringe the edges of a curved lid → antialiased edges need a few intermediate colours; the Generator looks at the result enlarged and raises the count if needed, staying under 20 KB.
- A very simplified chest may not read at 48 px → the preview includes that size; the human is the gate.
- `sharp` renders SVG through librsvg: avoid features it handles poorly (filters, fonts); use plain shapes and fills.
