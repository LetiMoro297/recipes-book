## MODIFIED Requirements

### Requirement: Photo frame size
Below 768 px of viewport width the frame SHALL be as wide as the page column. From 768 px up its height SHALL be at most 25vh and at most 450 px, with its width following from the ratio. The size SHALL NOT depend on the size of the image file.

#### Scenario: Rules in the component
- **WHEN** the style of `src/lib/PhotoFrame.svelte` is read
- **THEN** it has a `@media (min-width: 48rem)` block in which the frame height is `min(25vh, 450px)`, its width is derived from that height and the ratio, and the frame is centred (`margin-inline: auto`); outside the media block the frame is `width: 100%` and centred; the image has `object-fit: cover`

#### Scenario: Phone (manual)
- **WHEN** a recipe with a photo and an ingredient with a photo are opened at 360 px wide
- **THEN** each photo is centred at the top and as wide as the page column, the recipe photo 4:3 and the ingredient photo square; manual step in `docs/manual-steps.md`

#### Scenario: Tablet and desktop (manual)
- **WHEN** the same two pages are opened at 768 and at 1280 px wide in a window 800 px tall, and the window is made 1400 px tall
- **THEN** at 800 px tall each photo is centred, 200 px high (25vh), the recipe photo about 267 px wide and the ingredient photo 200 px wide; at 1400 px tall it is 350 px high; a placeholder has the same size and place; manual step in `docs/manual-steps.md`
