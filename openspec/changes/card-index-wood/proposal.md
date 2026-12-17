## Why

The home now shows the human's drawing of a wooden chest, but its top view (the end of the zoom) and the `/schedario` box are still built from the paper palette (`--color-line`, a pale beige with a lined pattern on the top view). The chest opens onto a box of another material. The human decided that both take the colours of the chest drawing: a plain wood-coloured frame and a plain cream inside.

## What Changes

- Two custom properties in `src/app.css`, taken from the approved drawing `src/lib/assets/home/box.png`: `--box-wood` (the wood of the chest, `#775438`) and `--box-cream` (the cream of the cards seen inside it, `#e2d3ba`). They were measured as the mean colour of the opaque pixels of the chest's front and of the card edges visible in its opening.
- The frame (border) of the `/schedario` box and of the top view of the home zoom uses `--box-wood`; their inside uses `--box-cream`, plain: no pattern, no lines, no gradient. The top view loses its horizontal lines.
- The two surfaces keep their geometry as now (frame width, radius, position); only the colours change, and since they are the same on both, the landing on `/schedario` shows no flash of another colour.
- Colours are written once, in `src/app.css`; the pages use `var(--box-…)` and no colour value.
- `README.md`: manual steps "Open and land" and "Box and scroll" follow.

Out of scope: floral paper, texture or any decoration of the box (a separate idea in `docs/roadmap.md`), the colours of dividers, tabs and index cards, the global paper palette and the page background, the geometry or timing of the animations, the app icons (`app-icon-box`), the lid animation (`home-lid-hinge`). No new ADR: it is a visual choice that the specs record; ADR 0003 (cream and warm browns, paper look) still holds.

## Dependencies

`home-box-artwork` (archived): the final chest drawing is the source of the colours.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `card-index`: "Card index appearance" (the box takes the colours of the chest).
- `cookbook-home`: new requirement "Top view colours" (the top view of the zoom takes the same colours).

## Impact

- Changed: `src/app.css` (two properties), `src/routes/schedario/+page.svelte` and `src/routes/+page.svelte` (the colours of the box and of the top view, styles only), `src/app.css.test.ts`, `README.md`.
- No new dependency, no change to markup, behaviour, geometry or animation.
