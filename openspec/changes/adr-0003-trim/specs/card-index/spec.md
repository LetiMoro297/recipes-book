## REMOVED Requirements

### Requirement: Card index look
**Reason**: its rules were the removed ADR 0003 decisions (system fonts only, nothing from another origin, phone first). The rest is re-stated as "Card index appearance": OpenSpec cannot drop a scenario from a modified requirement, so the requirement is renamed.
**Migration**: "Card index appearance".

## ADDED Requirements

### Requirement: Card index appearance
The page SHALL show the box of index cards seen from above, the dividers and the recipe tabs standing in it from `A` at the top to `Z` at the bottom, in the paper cookbook look of ADR 0003 (the custom properties of `src/app.css`). The page scrolls vertically in the normal way (mouse wheel, finger), with no scroll effect.

#### Scenario: Box and scroll (manual)
- **WHEN** `/schedario` is opened at 1280 pixels wide with recipes under several letters and scrolled with the mouse wheel
- **THEN** it reads as a box of index cards seen from above, dividers `A` to `Z` from top to bottom with each recipe's tab, its index part in bold, coloured by diet like its card; the page scrolls normally with no effect; manual step in `README.md`

## MODIFIED Requirements

### Requirement: Card look
The card SHALL look like a real paper index card: a visible border and a paper texture, with its background in the soft colour of the recipe's diet (`--diet-<code>-soft`) and its accents in the strong one (`--diet-<code>`), carrying the diet code in a `data-diet` attribute. The photo is medium-small (well under the card's width on a desktop) and looks taped onto the card with sticky tape. The texture, the tape and every other decoration are drawn with CSS or inline SVG: no image file and no `data:` URL. The card fits the viewport: when its content is taller than the viewport, the card scrolls inside.

#### Scenario: Diet of the card
- **WHEN** the cards of a vegan, a vegetarian and an other recipe are rendered
- **THEN** they carry `data-diet="vegan"`, `data-diet="vegetarian"` and `data-diet="none"`

#### Scenario: Paper, colours and tape (manual)
- **WHEN** the cards of three recipes with the three diets, one with a photo, are opened at 1280 pixels wide
- **THEN** each card reads as a paper index card with a border and a texture, its background green for vegan, warm yellow for vegetarian, terracotta for the others, told apart at a glance; the photo is medium-small and looks taped on with sticky tape; manual step in `README.md`

### Requirement: Card animation
When a card opens while the card index is already shown (a tab clicked, or Forward to `/schedario#<id>`), the card SHALL slide out of the box: it starts at its tab's place in the box, as small as the tab is wide, and moves and grows until it is over the box where it rests (centred, full size). When it closes (Back, a click outside, Escape), it SHALL slide back into the box: the same movement in reverse, ending at its tab's place, wherever the tab is at that moment (also when the tab is outside the viewport). The dimming over the box SHALL fade in and out over the same time. Each movement lasts 0.45 seconds; the box does not move or scroll.

A movement interrupted by the opposite one (closing while the card is still sliding out, reopening while it slides back) SHALL turn round from where the card is, with no jump. While the card moves it keeps its content (the closing card still shows its recipe).

The card SHALL NOT move when the page is arrived at with a card open (`/schedario#<id>` opened directly or reloaded, the "← Scheda ricetta" link of the recipe page, Back or Forward from another page): it is shown at rest at once, like the box. Closing it afterwards slides it back into its tab. Leaving the page while a card is open (a link in the card, Back or Forward to another page) shows the next page at once, with no movement.

When the device asks for reduced motion (`prefers-reduced-motion: reduce`, ADR 0003), nothing SHALL move or fade: the card and the dimming appear and disappear at once, in the same cases.

#### Scenario: Start and end of the movement (checked on the pure function)
- **WHEN** the frame of the movement is computed for a tab at left 100, top 600, width 160 and a card at rest at left 400, top 100, width 512, at progress 0, 0.5 and 1
- **THEN** at 0 the card is moved by (−300, 500) and scaled by 0.3125 (the tab's width over the card's), at 0.5 moved by (−150, 250) and scaled by 0.65625, at 1 not moved and at scale 1

#### Scenario: When the card moves (checked on the pure function)
- **WHEN** the duration of the movement is computed for a card opened after the page is shown, a card open on arrival, and each of them with reduced motion
- **THEN** it is 450 milliseconds for the first, 0 for the second, and 0 for both with reduced motion

#### Scenario: Slide out and back (manual)
- **WHEN** at 1280 pixels wide a tab in the middle of the viewport is clicked, then Back is pressed; then a tab is clicked, the area outside the card is clicked; then a tab is clicked and Escape is pressed
- **THEN** each time the card rises from its tab and grows to its place over the box while the dimming fades in, and on closing shrinks back into its tab while the dimming fades out; the box does not move; the address, history and focus behave as in "Opening and closing the card"; manual step in `README.md`

#### Scenario: Forward (manual)
- **WHEN** a card is opened from a tab, closed with Back, and Forward is pressed
- **THEN** the card slides out of its tab again; manual step in `README.md`

#### Scenario: Turned round (manual)
- **WHEN** a tab is clicked and Escape is pressed while the card is still sliding out
- **THEN** the card goes back into its tab from where it was, with no jump; manual step in `README.md`

#### Scenario: Arrival with a card open (manual)
- **WHEN** `/schedario#<id>` of a recipe filed under `Z` is opened in a new tab, or "← Scheda ricetta" is clicked on a recipe page, and then the area outside the card is clicked
- **THEN** the card is shown at rest at once, with no movement; after the click it slides back towards its tab (leaving the viewport when the tab is below it); manual step in `README.md`

#### Scenario: Leaving the page (manual)
- **WHEN** a card is opened from a tab and its "Vai alla ricetta" link is clicked
- **THEN** the recipe page shows at once, with no movement of the card; manual step in `README.md`

#### Scenario: Reduced motion (manual)
- **WHEN** reduced motion is emulated (DevTools, Rendering, `prefers-reduced-motion: reduce`), a tab is clicked, then Escape is pressed
- **THEN** the card and the dimming appear at once at rest and disappear at once, with no movement or fade; manual step in `README.md`

#### Scenario: Phone (manual)
- **WHEN** at 360 pixels wide a tab is clicked, then the area outside the card is clicked, for a short recipe and for the recipe with many ingredients
- **THEN** the card slides out of its tab and back in, and the tall card still scrolls inside once at rest; manual step in `README.md`
