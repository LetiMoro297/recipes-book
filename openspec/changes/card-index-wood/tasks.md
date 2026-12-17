## 1. Colours

- [x] 1.1 Measure the two colours again on `src/lib/assets/home/box.png` with a throwaway `sharp` script in `$TMPDIR` (deleted when done): mean of the opaque pixels of the front body (x 160–1040, y 400–780) and of the card edges seen in the opening (x 160–1040, y 325–380, opaque pixels). Expect `#775438` and about `#d3c6ae`; if one is off by more than a few units per channel, stop and report to the Orchestrator (design.md, "Colours measured on the drawing")
- [x] 1.2 `src/app.css`: in the palette, add `--box-wood: #775438` and `--box-cream: #d3c6ae` with a one-line comment (colours of the chest drawing)
- [x] 1.3 `src/app.css.test.ts`: a test that `--box-wood` and `--box-cream` are defined with these values, that the contrast of `--color-ink` on `--box-cream` is at least 4.5:1 (existing `color` and `contrast` helpers), and that `src/routes/schedario/+page.svelte` and `src/routes/+page.svelte` use `var(--box-wood)` and `var(--box-cream)`, contain no `repeating-linear-gradient`, and that the rules of the box (`.box`) and of the top view (`.top-view`) hold no `#…` or `rgb(…)` value (check these rules only: `/schedario` defines `--dim: rgb(…)` for the dimming, out of scope; the existing home test stays). Check it fails before 2.x and passes after

## 2. The surfaces

- [x] 2.1 `src/routes/schedario/+page.svelte`: the `.box` frame uses `var(--box-wood)` and its background is plain `var(--box-cream)`. Nothing else changes (width, radius, padding)
- [x] 2.2 `src/routes/+page.svelte`: the `.top-view` frame and background are the same as 2.1: remove the lines (`repeating-linear-gradient`); frame width and position stay as now. Update its comment
- [x] 2.3 Check that no other rule reads `--color-line` for the box, and that the dividers, tabs and index cards are unchanged

## 3. Documentation and checks

- [x] 3.1 `README.md`, "Manual steps": "Open and land" says the view ends in a plain wood-coloured frame with a plain cream inside and lands on `/schedario` with no change of colour; "Box and scroll" (card index) reads as the spec says. If the README describes the box colours elsewhere, update it
- [x] 3.2 Run the local checks: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`. Run `npm run test:e2e -- e2e/home.spec.ts e2e/card-index.spec.ts` (no change expected: they do not read colours)
- [x] 3.3 Build and start (`npm run build && npm start`) and look at the home zoom and `/schedario` at 1280 px and at 360 px: frame and inside match the drawing, no flash at the landing, text readable
