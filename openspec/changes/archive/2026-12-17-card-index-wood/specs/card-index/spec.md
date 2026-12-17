## MODIFIED Requirements

### Requirement: Card index appearance
The page SHALL show the box of index cards seen from above, the dividers and the recipe tabs standing in it from `A` at the top to `Z` at the bottom, in the paper cookbook look of ADR 0003 (the custom properties of `src/app.css`). The box SHALL take the colours of the wooden chest drawing of the home (capability `cookbook-home`, "Box drawing"): a plain wood-coloured frame (`--box-wood`, `#775438`) around a plain cream inside (`--box-cream`, `#d3c6ae`), with no pattern, texture or lines. The two colours are custom properties defined once in `src/app.css` (taken from `src/lib/assets/home/box.png`); the rules of the box use them through `var(--box-…)` and write no colour value. The page scrolls vertically in the normal way (mouse wheel, finger), with no scroll effect.

#### Scenario: Box colours defined once
- **WHEN** `src/app.css` and `src/routes/schedario/+page.svelte` are read
- **THEN** `src/app.css` defines `--box-wood: #775438` and `--box-cream: #d3c6ae`, the page's box uses `var(--box-wood)` for its frame and `var(--box-cream)` for its inside, and the rules of the box (its frame and inside) write no `#…` or `rgb(…)` colour value; other rules of the page, such as the dimming `--dim`, are not concerned

#### Scenario: Text readable on the inside
- **WHEN** the colours of `src/app.css` are read
- **THEN** the contrast between `--color-ink` and `--box-cream` is at least 4.5:1

#### Scenario: Box and scroll (manual)
- **WHEN** `/schedario` is opened at 1280 pixels wide with recipes under several letters and scrolled with the mouse wheel
- **THEN** it reads as a box of index cards seen from above, in a plain wood-coloured frame with a plain cream inside (the colours of the chest drawing, no pattern); dividers `A` to `Z` from top to bottom with each recipe's tab, its index part in bold, coloured by diet like its card; the page scrolls normally with no effect; manual step in `README.md`
