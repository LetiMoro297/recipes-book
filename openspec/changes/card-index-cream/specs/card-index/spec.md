## MODIFIED Requirements

### Requirement: Card index appearance
The page SHALL show the box of index cards seen from above, the dividers and the recipe tabs standing in it from `A` at the top to `Z` at the bottom, in the paper cookbook look of ADR 0003 (the custom properties of `src/app.css`). The box SHALL be a plain wood-coloured frame (`--box-wood`, `#775438`, the wood of the chest drawing of the home, capability `cookbook-home`, "Box drawing") around a plain, light cream inside (`--box-cream`, `#efe4cf`, chosen by the human), with no pattern, texture or lines. The two colours are custom properties defined once in `src/app.css`; the rules of the box use them through `var(--box-…)` and write no colour value. The page scrolls vertically in the normal way (mouse wheel, finger), with no scroll effect.

#### Scenario: Box colours defined once
- **WHEN** `src/app.css` and `src/routes/schedario/+page.svelte` are read
- **THEN** `src/app.css` defines `--box-wood: #775438` and `--box-cream: #efe4cf`, the page's box uses `var(--box-wood)` for its frame and `var(--box-cream)` for its inside, and the rules of the box (its frame and inside) write no `#…` or `rgb(…)` colour value; other rules of the page, such as the dimming `--dim`, are not concerned

#### Scenario: Text readable on the inside
- **WHEN** the colours of `src/app.css` are read
- **THEN** the contrast between `--color-ink` and `--box-cream` is at least 4.5:1

#### Scenario: Box and scroll (manual)
- **WHEN** `/schedario` is opened at 1280 pixels wide with recipes under several letters and scrolled with the mouse wheel
- **THEN** it reads as a box of index cards seen from above, in a plain wood-coloured frame with a plain light cream inside (no pattern), the inside lighter than the chest drawing's cream and still distinct from the page background; dividers `A` to `Z` from top to bottom with each recipe's tab, its index part in bold, coloured by diet like its card; the page scrolls normally with no effect; manual step in `README.md`

#### Scenario: Phone (manual)
- **WHEN** at 360 pixels wide a tab is clicked, then the area outside the card is clicked, for a short recipe and for the recipe with many ingredients
- **THEN** the card slides out of its tab and back in, and the tall card still scrolls inside once at rest; manual step in `README.md`
