## Why

The recipe and ingredient photos are cropped to a frame as wide as the page column. On a tablet or a desktop the frame is huge and pushes the title and the facts of the page down the screen. The human wants the photo centred at the top, full width on a phone and capped in height from tablet up, so the page content stays in view; 1200 px sources stay sharp at 2× at that size.

## What Changes

- New capability `photo-frame`: the layout of the photo of the recipe page (4:3) and of the ingredient page (1:1), shared by both through `src/lib/PhotoFrame.svelte`:
  - centred horizontally at the top of the page;
  - phone (below 768 px wide): the full width of the page column, as now;
  - tablet and up (768 px wide and more): height at most 25vh and at most 450 px, width following from the ratio.
- The "Photo" requirements of `recipe-page` and `ingredient-page` point to it; the crop (4:3, square), the placeholder and the alternative text do not change.
- `README.md`: the manual steps of the two pages check the layout at phone and desktop widths.

Out of scope: the photo on the index card (`card-index`, its own medium-small taped look), the photo route and files (`photos-in-content`), the placeholder drawing, the ratios, any change to the order of the page parts, the spacing between photo and following text, the content of `README.md` beyond the manual steps.

## Dependencies

None. It runs in parallel with `photos-in-content` and `recipe-groups`, which do not touch the photo layout.

## Capabilities

### New Capabilities

- `photo-frame`: where the photo of the recipe and ingredient pages sits and how big it is, per width.

### Modified Capabilities

- `recipe-page`: "Photo" (the frame follows `photo-frame`; the scenario "Landscape crop (manual)" checks the layout too).
- `ingredient-page`: "Photo" (same, for the square).

## Impact

- Changed: `src/lib/PhotoFrame.svelte` (styles), `src/lib/PhotoFrame.test.ts` (new), `README.md`.
- No new dependency, no new ADR: the sizes are layout decisions the specs state.
