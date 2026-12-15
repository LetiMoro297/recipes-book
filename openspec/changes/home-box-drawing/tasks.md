## 1. Placeholders

- [x] 1.1 Write a throwaway Node script in `$TMPDIR` (standard library only: `node:zlib`, `node:fs`; never committed, deleted when done) that draws the three placeholders of design.md, "Placeholders", and run it once. Put `box.png`, `box-lid.png` and `box-lid-open.png` (1200 × 900, 8-bit RGBA, transparent, 45 px margin) in `src/lib/assets/home/`. Look at each file on a coloured background and check the hinge line (y 300, x 200–1000), the opening (x 150–1050, y 300–390), the body (down to y 855) and the open lid (y 45–300) against the cookbook-home scenario "Placeholders mark the geometry"

## 2. Geometry and zoom

- [x] 2.1 In `src/lib/home-box.ts` export `canvas`, `hingeY`, `opening` and `zoomTarget(box, viewport)` (design.md, "Geometry in `src/lib/home-box.ts`"), with a comment that the drawings follow this geometry. Unit tests in `src/lib/home-box.test.ts`: cookbook-home scenarios "Zoom target" (both viewports) and "Geometry written once" (the exported values), and "Files" (the three PNG files: signature, IHDR 1200 × 900, bit depth 8, colour type 6, read with `node:fs`)

## 3. The page

- [x] 3.1 In `src/routes/+page.svelte` replace the inline SVG of the box by the stack of three `img` imported with `?no-inline` (design.md, "Three `img` in one stack" and "Importing the files"): order open lid, box, closed lid; `alt=""`, `width="1200"`, `height="900"`, `draggable="false"`; the open lid at `scaleY(0)` at rest; remove the SVG-only styles; keep the link, its `aria-label`, the focus outline and the title untouched
- [x] 3.2 Hover: darken the whole stack slightly (design.md, "The zoom", hover); tune the value by eye on the placeholders
- [x] 3.3 Rewrite the lid step of `open()`: the closed lid shrinks to the hinge line, then the open lid grows from it, `lidMs / 2` each (design.md, "The lid animation"); zoom with `zoomTarget(...)` instead of the inline arithmetic; `reset()` still returns the box to rest (cancels the animations, clears the link's style); decision, reduced motion, second click and `goto` unchanged
- [x] 3.4 Update `src/routes/page.test.ts`: the box link holds exactly three `img` (`alt=""`, `width="1200"`, `height="900"`), no visible text and no `data:`; the title's `svg` is still `aria-hidden`; "has no image and no data URL" becomes "the only images are the three of the box link, and no data URL"
- [x] 3.5 Update `e2e/home.spec.ts`: the link content is the three images and nothing else; every `img` `src` answers 200 `image/png` (cookbook-home scenario "Layers in the markup"). Run `npm run test:e2e -- e2e/home.spec.ts`

## 4. Documentation

- [x] 4.1 `README.md`: in the description, the home shows the drawing of a recipe box in three PNG layers (the lid opens, then the zoom); mention where the layers live (`src/lib/assets/home/`, 1200 × 900, placeholders until the final drawings replace them) and that the geometry is in `src/lib/home-box.ts`. In "Manual steps" → "Home", update "Size and look" and "Open and land" and add "Hover", one per manual scenario of `cookbook-home`; check the zoom on a phone-sized viewport too

## 5. Checks

- [x] 5.1 Run the local checks: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`; `npm run build` and look for `data:` in the home's HTML

## 6. Follow the merged main spec (after `adr-0003-trim`)

- [x] 6.1 `e2e/home.spec.ts`: the test "the home has no data URL and no font file" follows the scenario "No image and no font file" (cookbook-home, "Embroidered home title"): besides no `data:` URL and no `@font-face`, the HTML has no `img` outside the box link (remove the `<a>…</a>` link, then no `<img`). In the test of the box link, an image `src` only has to be not a `data:` URL (replace the check that it starts with `/`); the 200 `image/png` check stays. No test refers to 360 px or to the origin of resources. Run `npm run test:e2e -- e2e/home.spec.ts`
- [x] 6.2 `src/routes/page.test.ts`: check that it follows "Link markup" and "No image and no font file" (three `img` with `alt=""`, `width="1200"`, `height="900"`, no visible text in the link, no `img` outside the link, no `data:`); change only what differs
- [x] 6.3 `README.md`: check that the description of the home and the manual steps of "Home" follow the merged spec: no 360 px guarantee and no resources-from-outside rule (a phone-sized viewport stays only as the condition of the zoom check in "Open and land"); change only what differs
- [x] 6.4 Run the local checks again (task 5.1, without the build)
