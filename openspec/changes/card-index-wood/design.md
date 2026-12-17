## Context

`/schedario` draws its box with `border: 0.5rem solid var(--color-line)` and a background of `color-mix(in srgb, var(--color-line) 35%, var(--color-paper))`. The home's `.top-view` (the layer faded in at the end of the zoom) repeats the same frame and background and adds horizontal lines. The two must stay identical at the landing, so that `/schedario` appears with no flash of another colour (spec `cookbook-home`, "Opening the box").

## Decisions

- **Colours measured on the drawing.** The human asked for the colours of the wooden chest, from the approved, palette-reduced `box.png`. Mean colour of the opaque pixels: the front body (x 160–1040, y 400–780) is `#775438`; the card edges visible in the opening (x 160–1040, y 325–380, opaque pixels) are about `#d3c6ae`. These two values are fixed as `--box-wood: #775438` and `--box-cream: #d3c6ae`. The Generator checks them again with a throwaway `sharp` script in `$TMPDIR` (sharp is already a dev dependency); if a value is off by more than a few units it reports it instead of choosing another colour.
- **Two custom properties in `src/app.css`**, in the palette block, next to the other palette variables, with a comment "colours of the chest drawing". The properties are not derived from `--color-line`/`--color-paper`: the box is no longer tied to the paper palette. The page background and the text colours do not change.
- **Plain surfaces.** The frame is `--box-wood`, the inside `--box-cream`, with no gradient, pattern, texture or lines (they are a separate idea in the roadmap). The `repeating-linear-gradient` of the top view is removed.
- **Same colours in both places.** Frame width, radius and position are not touched. The rules of the box and of the top view are the only places that read the properties; the rules of both write no colour value (the existing test of the home forbids `#…` and `rgb(…)` in its markup and style; `/schedario` keeps its `--dim: rgb(…)` for the dimming, which this change does not touch, so its check covers only the box's rules).
- **Contrast.** Text on the box inside (divider letters are `--color-paper` on `--color-ink`; tabs have their own diet background) is unchanged. `--color-ink` on `--box-cream` stays above 4.5:1; a test checks it with the existing helper of `src/app.css.test.ts`.
- **No dependency, no ADR.** Nothing is added to runtime or dev dependencies. The colour choice is a visual one, recorded in the spec.

## Risks

- The wood is darker than the page paper: the frame now stands out more. Accepted by the human (decision recorded in the task). A manual check at 1280 px and at 360 px covers it.
- If the human redraws the chest, the two colours are changed by hand: they are not read from the PNG at build time (a build step for two values would cost more than it saves).
