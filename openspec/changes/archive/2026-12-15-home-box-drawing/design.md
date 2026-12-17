## Context

- `src/routes/+page.svelte` draws the box as an inline SVG (viewBox 240 × 180) and animates it with the Web Animations API in `open()`: the `lid` group is flipped (`scaleY(-0.7)`, 0.5 s), then the box is lifted into a fixed layer (`position: fixed` at its rectangle) and a transform `translate + scale` zooms on its opening (0.7 s) while `.top-view` fades in, then `goto(cardIndexPath)`. `reset()` cancels all animations and removes the box's inline style (Back from the bfcache).
- `src/lib/home-box.ts` holds `lidMs`, `zoomMs` and the pure `boxClick`. The zoom arithmetic (opening of 200 × 20 units around (120, 56) of a 240 × 180 drawing) is inline in the page, untested.
- `src/routes/page.test.ts` (component, server render) and `e2e/home.spec.ts` (HTTP) currently require an `svg` link content and no `img`.
- No browser test runs (README, "Manual steps"); Vitest runs in the `node` environment. Movement is verified by manual steps, its arithmetic by unit tests on pure functions.

## Goals / Non-Goals

**Goals:**
- The box as three PNG layers, with the geometry (hinge, opening) fixed in one place so the human can swap the files with no code change.
- The two-step 2D lid animation, then the existing zoom, aimed at the opening rectangle.
- Placeholders that mark the geometry, so the animation can be seen working before the final drawings exist.

**Non-Goals:**
- Sharper zoom (a higher-resolution layer, SVG): the blur is accepted by the human.
- A 3D or flipped lid, a different reduced-motion experience, any change to the title, the top view or `/schedario`.
- A drawing specification file in the repository (the human has it).

## Decisions

### Three `img` in one stack, inside the link

The link contains one `div.stack` (`position: relative`, `aspect-ratio: 4 / 3`, filling the link's width) with three `<img alt="" width="1200" height="900" draggable="false">` positioned on top of each other (`position: absolute; inset: 0; width: 100%`), in DOM order open lid, box, closed lid (later siblings paint on top). The stack is the unit that is darkened on hover and zoomed.

Why: images keep the markup trivial and cacheable, the file swap needs nothing else, and `alt=""` plus the link's `aria-label` keeps the accessible name as today. The open lid goes behind the box so a final drawing whose open lid overlaps the box's back edge still looks right. Alternatives: CSS `background-image` (needs the URLs in CSS; `img` is the plainer decorative image); one flattened PNG (the lid parts must move independently); canvas (no reason).

`width`/`height` attributes give the intrinsic ratio before the images load, so the layout does not jump.

### Importing the files

The page imports the three files with Vite asset imports and the `?no-inline` suffix: `import box from '../lib/assets/home/box.png?no-inline'` (typed by `vite/client`, already referenced by SvelteKit). Vite then emits a hashed file under `_app/immutable/assets/` served by `adapter-node` with a long cache.

Why `?no-inline`: Vite inlines assets under 4 KiB as `data:` URLs. The placeholders are mostly transparent, so they compress to well under that, and the spec forbids `data:` URLs. A global `build.assetsInlineLimit: 0` would also work but changes every asset of the project. Alternatives: `static/` (the human chose `src/lib/assets/home/`, and hashed names make a replaced file bypass the caches).

Vitest renders the page through the same Vite pipeline, so `src/routes/page.test.ts` gets plain URL strings for the imports.

### Geometry in `src/lib/home-box.ts`

New exports next to `lidMs`, `zoomMs`, `boxClick`:
- `canvas = { width: 1200, height: 900 }`, `hingeY = 300`, `opening = { x: 150, y: 300, width: 900, height: 90 }`. The comment says that the drawings follow this geometry and that replacing them needs no change here.
- `zoomTarget(box, viewport)`: with `box` the on-screen size `{ width, height }` of the stack (the link) and `viewport` the inner size, returns `{ x, y, scale }`: `x = box.width × (opening.x + opening.width / 2) / canvas.width`, `y = box.height × (opening.y + opening.height / 2) / canvas.height` (the point of the box to zoom on, in the box's own pixels) and `scale = max(viewport.width / (box.width × opening.width / canvas.width), viewport.height / (box.height × opening.height / canvas.height))`. Same formula as the current inline code, with the new numbers, now testable.
- `lidMs` stays the total (0.5 s); each step takes `lidMs / 2`.

The page's CSS needs the hinge as a transform origin (`50% calc(300 / 900 * 100%)` on the lid layers). It cannot import a TypeScript constant, so the number appears in the CSS with a comment pointing at `home-box.ts`; the alternative of setting the origin from script on mount would leave the server render (and the no-JS case) with a wrong origin. The duplication is one number and is covered by the placeholders: a wrong origin shows at once in the manual steps.

### The lid animation

Two Web Animations in sequence, on the layers' own `img` elements, both with `transform-origin` on the hinge line and `fill: 'forwards'`:
1. closed lid: `scaleY(1)` → `scaleY(0)`, `lidMs / 2`, `ease-in`;
2. open lid: `scaleY(0)` → `scaleY(1)`, `lidMs / 2`, `ease-out`.

At rest the open lid is `scaleY(0)` in CSS (it is invisible and takes no click), so the first paint and the no-JS page show the closed box. The closed lid hangs below the hinge (it covers the opening) and the open lid stands above it, so scaling both towards the hinge line reads as a lid lifting up on its back edge, in 2D: no flipped image, no perspective.

Why scale and not rotate: the drawings are flat; a `scaleY` toward the hinge is the cheapest believable lift and is what the human asked for.

### The zoom

Kept as it is, on the link: before it starts, `getBoundingClientRect()` of the link (the same size as the stack) gives the rectangle where it stands; it is lifted into `position: fixed` at that rectangle, with `transform-origin` at `zoomTarget(...).x/y` and the same `translate(centre of viewport − point) scale(s)` animation (0.7 s, `ease-in`) while `.top-view` fades in (unchanged keyframes). Then `goto(cardIndexPath)`.

`reset()` is unchanged in spirit: cancel all animations (this also returns the lids to their CSS state), remove the link's inline style, restore `overflow`.

Hover: `.box:hover .stack { filter: brightness(…) }` on the stack, so the three layers darken together; the value is a first guess ("slightly", about 0.9) that the Generator tunes by eye on the placeholders and the human can adjust later. No transition (nothing on the home moves except the opening).

Raster cost: the stack is scaled by about 30× and the compositor may raster the three 1200 × 900 images at that scale. It already blurs (accepted); if a phone struggles, hiding the layers that no longer show at the zoom start (the closed lid at `scaleY(0)`) with `visibility: hidden` is a cheap fix. Checked in the manual step "Open and land" on a phone-sized viewport.

### Placeholders

Three PNG files, 1200 × 900 RGBA, transparent, marking the geometry with plain shapes in the site palette (the values in `src/app.css`, which the spec lists):
- `box.png`: body below y 390 down to y 855 (ink brown `#4a3426` outline, terracotta `#9c4a2a` fill) with the opening trapezoid y 300–390 (x 200–1000 at the hinge widening to x 150–1050) in butter `#f2dc95`, rows of cream-coloured card edges, and the hinge line drawn on top (line beige `#dccbab`, y 300, x 200–1000);
- `box-lid.png`: the closed lid, a rose `#eab3bb` trapezoid with back edge on the hinge (x 200–1000, y 300) and front edge x 150–1050 at y 390, plus a front rim down to about y 420;
- `box-lid-open.png`: the open lid, a sky `#a9c8de` rectangle x 200–1000, y 45–300, bottom edge on the hinge line.

All inside the 45 px margin, nothing in `box.png` above the hinge line. No text.

**How they are produced** (nothing is added to the project):
1. The Generator writes a throwaway Node script in `$TMPDIR` (never committed, deleted when done) that rasterizes the shapes into an RGBA buffer and encodes the PNG with `node:zlib` (`deflateSync`, `crc32`) only: no image library, no `npm install`, no dev or runtime dependency.
2. It runs it once and copies the three files into `src/lib/assets/home/`.
3. It checks each file with a quick read of the PNG header (size, colour type) and by looking at the files on a coloured background; the unit test below keeps the format from drifting.

The script is not kept: the placeholders are meant to be replaced, so a generator would only be dead code. If the human wants different placeholders, the Generator regenerates them the same way.

### Tests

- Unit (`src/lib/home-box.test.ts`): `zoomTarget` ("Zoom target": the two viewports of the spec, plus the exported constants of "Geometry written once"); the three files of `src/lib/assets/home/` read as PNG with `node:fs` (signature, IHDR: 1200 × 900, bit depth 8, colour type 6) ("Files"). The test also guards the human's replacements against a wrong size or format.
- Component (`src/routes/page.test.ts`): the box link holds exactly three `img` with `alt=""`, `width="1200"`, `height="900"` and no `data:` in the HTML, no visible text, the title's `svg` still `aria-hidden`; the "no image" test becomes "the only images are the three of the box link".
- HTTP (`e2e/home.spec.ts`): link content is the three images and nothing else; every image `src` answers 200 `image/png` and is not a `data:` URL; the test of the home's HTML and stylesheets ("No image and no font file") has no `img` outside the box link, no `data:` URL and no `@font-face`. `e2e/home.spec.ts` is the only e2e file affected; it is run by the Generator.
- Manual: the scenarios marked manual in `cookbook-home`, in `README.md` "Home".

## Risks / Trade-offs

- [The final drawings do not follow the geometry within ±10 px] → the lid shrinks to the wrong line or the zoom misses the opening; the manual steps show it at once, and the numbers are in one file (`home-box.ts`) plus one in the CSS.
- [The zoomed raster is heavy on a phone] → see "The zoom"; the blur is accepted, memory is checked manually.
- [The final PNGs are heavy (large files on a phone)] → three 1200 × 900 PNGs; the human exports them optimised. Not enforced here.
- [The open lid image is not loaded when the click comes] → it is in the HTML from the first paint (a `scaleY(0)` image still loads), so it is as ready as the closed box.
- [`?no-inline` not typed or not honoured by the toolchain] → `vite/client` declares `*?no-inline` and Vite 8 supports it; the e2e check on `data:` catches an inlined image.

## Migration Plan

None: no data, no schema. The change replaces the SVG and the markup of one page. The human replaces the placeholders by dropping the final files over them.
