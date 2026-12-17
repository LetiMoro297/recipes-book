## Why

The recipe box on the home is a hand-written SVG. The human wants a real drawing, made outside the project, that they can swap in without touching the code. The drawing comes as three PNG layers (the box without its lid, the closed lid, the open lid) on one canvas with a fixed geometry, so the code can animate the lid and zoom into the opening whatever the drawing looks like. Until the final drawings exist, the change ships placeholders with the same names and sizes.

## What Changes

- The box on the home is made of three stacked PNG images in `src/lib/assets/home/`: `box.png`, `box-lid.png`, `box-lid-open.png`, each 1200 × 900, RGBA, transparent. They replace the inline SVG. Only the box changes: the embroidered title stays as it is.
- This change ships **placeholders**: simple shapes in the site palette marking the fixed geometry (hinge line, opening rectangle, body, areas). The human replaces them later with files of the same name and size; no code changes then.
- The geometry the code relies on (hinge line, opening rectangle) is written once, in `src/lib/home-box.ts`.
- Opening animation: on click the closed lid shrinks up to the hinge line, then the open lid grows up from it (2D, no flipped image), 0.5 s in total; then the existing zoom into the opening (0.7 s) with the top view fading in, and navigation to the card index. The zoom now targets the opening rectangle of the drawing.
- Hover: the whole image darkens slightly (replaces the darker tin of the SVG).
- The PNG blurs during the zoom, before the top view covers it: accepted by the human.
- Unchanged: the box is one link to the card index with the accessible name "Apri lo schedario"; the images are decorative; reduced motion, modified clicks, second click and Back behave as today (`boxClick`).
- Specs: `cookbook-home` no longer forbids images (the home's only images are the three box layers) and describes the layers, the new animation and the hover.
- `README.md`: description and manual steps of the home updated; where the drawing lives and that it is replaceable.
- Tests: unit test of the zoom geometry and of the placeholder files (format and size), updated component and e2e tests of the home.

Out of scope: the final drawings (made by the human outside the project); any change to the embroidered title, the top view or the card index; a specification file for the drawing in the repository; a different animation under reduced motion; browser e2e tests (a roadmap idea); an ADR (nothing in the product decisions changes: the drawing is the same box, only its source).

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `cookbook-home`: "Embroidered home title" (the home may carry images: the three box layers), "Recipe box link" (a drawing of three PNG layers instead of inline SVG, hover darkens the whole image), "Opening the box" (the lid opens in 2D on the hinge line, the zoom targets the opening rectangle); new requirement "Box drawing" (files, size, geometry, stacking, placeholders replaceable by file swap).

## Impact

- New: `src/lib/assets/home/box.png`, `box-lid.png`, `box-lid-open.png` (placeholders).
- Changed: `src/lib/home-box.ts` (geometry constants, zoom computation) and its test, `src/routes/+page.svelte` (images instead of SVG, the two-step lid animation, the zoom), `src/routes/page.test.ts`, `e2e/home.spec.ts`, `README.md`.
- No new runtime or dev dependency (the placeholders are generated once with Node's standard library, see `design.md`). No new ADR.
