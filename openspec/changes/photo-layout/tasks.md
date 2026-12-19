## 1. Layout

- [ ] 1.1 `src/lib/PhotoFrame.svelte`: add the layout rules to the scoped style as in `specs/photo-frame/spec.md` and `design.md`: outside a media query `width: 100%` and `margin-inline: auto`; inside `@media (min-width: 48rem)` `height: min(25vh, 450px)`, the width derived from that height and the ratio, centred. The ratio must reach the CSS so one rule serves both pages (for example the `ratio` prop as a number in a custom property set with `style:`). The image keeps `object-fit: cover`; the placeholder fills the same frame. The pages stay unchanged.
- [ ] 1.2 `src/lib/PhotoFrame.test.ts` (new; read `src/lib/PhotoFrame.svelte` with `readFileSync` as `src/lib/BackButton.test.ts` does). Tests named after the scenarios "Rules in the component" and "One component for both pages" of `specs/photo-frame/spec.md`: the media block, `min(25vh, 450px)`, the centring and `object-fit: cover` are in the style; both pages (`src/routes/ricette/[id]/+page.svelte`, `src/routes/ingredienti/[id]/+page.svelte`) render `PhotoFrame` with ratios `4 / 3` and `1 / 1` and set no width or height on it. Run `npm run test:unit -- src/lib/PhotoFrame.test.ts`: it passes.
- [ ] 1.3 Run the existing page tests (`npm run test:unit -- src/routes`) and the local checks: they pass.

## 2. Documentation

- [ ] 2.1 `README.md`: in the manual steps "Ingredient page" and "Recipe page" extend "Square crop" and "Landscape crop" with the layout: at 360 px the photo is centred and as wide as the column; at 768 and 1280 px in an 800 px tall window it is centred and 200 px high (recipe about 267 px wide, ingredient 200 px), 350 px high at 1400 px tall; a placeholder has the same size and place. Do not repeat the rules elsewhere.
