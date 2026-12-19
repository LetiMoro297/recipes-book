## Context

`src/lib/PhotoFrame.svelte` draws the photo (or the placeholder) of both pages: a `div.photo` with the `aspect-ratio` set from its `ratio` prop (`4 / 3` recipe, `1 / 1` ingredient), the image or the SVG filling it. It has no width rule, so it fills the page column (`.page`, `max-width: 42rem`). The index card has its own photo element and is not concerned.

## Goals / Non-Goals

**Goals:** photo centred at the top; full column width on a phone; capped height from tablet up; one place for the rules.

**Non-Goals:** see "Out of scope" in `proposal.md`.

## Decisions

### The rules live in `PhotoFrame.svelte` only

Both pages use the one component, so the layout is written once, in its scoped style; the pages are not touched. The spec is one new capability `photo-frame` instead of the same text in `recipe-page` and `ingredient-page`.

### Breakpoint: 768 px (`48rem`)

"Tablet" is read as the usual 768 px, written as `@media (min-width: 48rem)`. Below it (phones, also in landscape up to 767 px) the frame is `width: 100%` with the ratio; from it up the height is capped. Written in rem so it follows the user's font size like the 42 rem column.

### Height cap from the ratio, not from the image

From the breakpoint up, the frame gets `height: min(25vh, 450px)` and its width is computed from that height and the ratio (`height × 4/3` or `× 1`), with `margin-inline: auto` to centre it. A block `div` with `width: auto` stretches to the column and ignores `aspect-ratio`, so the width must be set explicitly (for example `width: calc(min(25vh, 450px) * 4 / 3)`; the Generator picks the way, for example a custom property holding the ratio as a number). The size must never depend on the intrinsic size of the file, so a missing or slow image does not move the page. The image keeps `object-fit: cover`.

At 768 px and up the capped frame is always narrower than the column (at most 450 × 4/3 = 600 px against a 640 px content width), so it needs no `max-width`.

### Why 450 px

A 1200 px source shown at 450 px is still sharp at 2× device pixel ratio (900 px needed). The cap is the limit of that; 25vh is what binds on almost every screen (a 450 px cap is reached only on viewports 1800 px tall).

### Tests

The project's tests have no browser (Playwright runs against HTTP only), so the rules are checked on the source of the component's style, as `BackButton.test.ts` does, and by manual steps in `README.md` at real widths.

## Risks

- A browser without `min()` ignores the cap: not a concern for the supported browsers (all modern ones support it).
