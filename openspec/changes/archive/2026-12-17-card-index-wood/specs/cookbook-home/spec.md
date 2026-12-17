## ADDED Requirements

### Requirement: Top view colours
The top view of the open box that fades in at the end of the zoom (requirement "Opening the box") SHALL have the same colours as the `/schedario` box (capability `card-index`, "Card index appearance"): a plain wood-coloured frame (`--box-wood`) around a plain cream inside (`--box-cream`), with no pattern, texture or lines. It uses the two custom properties of `src/app.css` through `var(--box-…)` and its rules write no colour value. It keeps its present frame width and covers the viewport as now; since the colours are the `/schedario` box's, the landing shows no flash of another colour.

#### Scenario: Top view uses the box colours
- **WHEN** `src/app.css` and `src/routes/+page.svelte` are read
- **THEN** the home's top view uses `var(--box-wood)` for its frame and `var(--box-cream)` for its inside, it has no `repeating-linear-gradient` or other background pattern, and the rules of the top view (its frame and inside) write no `#…` or `rgb(…)` colour value

#### Scenario: Wood and cream at the end of the zoom (manual)
- **WHEN** the home is opened at 1280 pixels wide and the box is clicked
- **THEN** at the end of the zoom the viewport shows a plain wood-coloured frame around a plain cream inside, without lines, and the landing on `/schedario` shows the same two colours with no flash of another colour; manual step in `README.md`
