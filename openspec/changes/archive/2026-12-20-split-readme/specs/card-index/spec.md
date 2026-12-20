## MODIFIED Requirements

### Requirement: Card opening
Clicking a tab SHALL show the index card of that recipe over the box and change the address to `/schedario#<id>`, adding one entry to the browser history; the box stays under it and is not scrolled. The card SHALL be a modal dialog labelled by the recipe title. Opening and closing move as defined in "Card opening animation" and "Card closing animation"; the page and the box appear with no animation.

#### Scenario: Open, Back, Forward (manual)
- **WHEN** `/schedario` is opened, a tab is clicked, then Back, then Forward are pressed
- **THEN** after the click the card is shown over the box and the address is `/schedario#<id>`; after Back the card is gone and the address is `/schedario`, with the box where it was; after Forward the card is shown again; manual step in `docs/manual-steps.md`

### Requirement: Card closing by click outside or Escape
While a card is open, a click outside the card SHALL close it: when the card was opened from a tab, as Back does (the history entry of the card is removed, so Forward reopens it and Back from the box does not); when the page was opened at `/schedario#<id>`, the address becomes `/schedario` with no new history entry. The Escape key SHALL close it as a click outside does.

#### Scenario: Click outside and Escape (manual)
- **WHEN** a card is opened from a tab and the area outside the card is clicked, then another card is opened and Escape is pressed, then Back is pressed
- **THEN** each card closes, the address is `/schedario`, and the last Back leaves the card index (it reopens no card); a click inside the card does not close it; manual step in `docs/manual-steps.md`

### Requirement: Card opened from the address
Opening `/schedario#<id>` directly SHALL show the box with that recipe's card open. An address whose hash is not the id of a recipe in the box (`/schedario#nope`, `/schedario#`) SHALL show the box with no card open.

#### Scenario: Card from the address (checked on the pure function)
- **WHEN** the open card is computed for the recipe ids `pasta-aglio-olio` and `torta` from the hashes `#torta`, `#nope`, `#` and the empty hash
- **THEN** the results are `torta`, none, none and none

#### Scenario: Server-rendered box
- **WHEN** `GET /schedario` is requested over HTTP for a database with recipes
- **THEN** the HTML has the box with all the tabs and no open card (the hash is never sent to the server)

#### Scenario: Direct address (manual)
- **WHEN** `/schedario#<id>` of an existing recipe is opened in a new tab and the area outside the card is clicked
- **THEN** the card of that recipe is shown open over the box; after the click the card is gone, the address is `/schedario` and Back leaves the card index; manual step in `docs/manual-steps.md`

#### Scenario: Unknown id (manual)
- **WHEN** `/schedario#nope` is opened
- **THEN** the box is shown with no card open; manual step in `docs/manual-steps.md`

### Requirement: Card photo and decoration
The photo SHALL be medium-small (well under the card's width on a desktop) and look taped onto the card with sticky tape. The texture, the tape and every other decoration SHALL be drawn with CSS or inline SVG: no image file, no `data:` URL. The card fits the viewport: when its content is taller than the viewport, the card scrolls inside.

#### Scenario: Paper, colours and tape (manual)
- **WHEN** the cards of three recipes with the three diets, one with a photo, are opened at 1280 pixels wide
- **THEN** each card reads as a paper index card with a border and a texture, its background green for vegan, warm yellow for vegetarian, terracotta for the others, told apart at a glance; the photo is medium-small and looks taped on with sticky tape; manual step in `docs/manual-steps.md`

### Requirement: Card opening animation
When a card opens while the card index is already shown (a tab clicked, or Forward to `/schedario#<id>`), the card SHALL slide out of the box: it starts at its tab's place in the box, as small as the tab is wide, and moves and grows until it is over the box where it rests (centred, full size). Each movement lasts 0.45 seconds; the box does not move or scroll. The dimming over the box SHALL fade in and out over the same time.

#### Scenario: Start and end of the movement (checked on the pure function)
- **WHEN** the frame of the movement is computed for a tab at left 100, top 600, width 160 and a card at rest at left 400, top 100, width 512, at progress 0, 0.5 and 1
- **THEN** at 0 the card is moved by (−300, 500) and scaled by 0.3125 (the tab's width over the card's), at 0.5 moved by (−150, 250) and scaled by 0.65625, at 1 not moved and at scale 1

#### Scenario: Forward (manual)
- **WHEN** a card is opened from a tab, closed with Back, and Forward is pressed
- **THEN** the card slides out of its tab again; manual step in `docs/manual-steps.md`

#### Scenario: Phone (manual)
- **WHEN** at 360 pixels wide a tab is clicked, then the area outside the card is clicked, for a short recipe and for the recipe with many ingredients
- **THEN** the card slides out of its tab and back in, and the tall card still scrolls inside once at rest; manual step in `docs/manual-steps.md`

### Requirement: Card closing animation
When a card closes (Back, a click outside, Escape), it SHALL slide back into the box: the same movement in reverse, ending at its tab's place, wherever the tab is at that moment (also when the tab is outside the viewport).

#### Scenario: Slide out and back (manual)
- **WHEN** at 1280 pixels wide a tab in the middle of the viewport is clicked, then Back is pressed; then a tab is clicked, the area outside the card is clicked; then a tab is clicked and Escape is pressed
- **THEN** each time the card rises from its tab and grows to its place over the box while the dimming fades in, and on closing shrinks back into its tab while the dimming fades out; the box does not move; the address, history and focus behave as in "Card opening", "Card closing by click outside or Escape" and "Card closing by Back"; manual step in `docs/manual-steps.md`

### Requirement: Card animation turned round
A movement interrupted by the opposite one (closing while the card is still sliding out, reopening while it slides back) SHALL turn round from where the card is, with no jump. While the card moves it keeps its content (the closing card still shows its recipe).

#### Scenario: Turned round (manual)
- **WHEN** a tab is clicked and Escape is pressed while the card is still sliding out
- **THEN** the card goes back into its tab from where it was, with no jump; manual step in `docs/manual-steps.md`

### Requirement: Card at rest on arrival
The card SHALL NOT move when the page is arrived at with a card open (`/schedario#<id>` opened directly or reloaded, the "← Scheda ricetta" link of the recipe page, Back or Forward from another page): it is shown at rest at once, like the box. Closing it afterwards slides it back into its tab.

#### Scenario: When the card moves (checked on the pure function)
- **WHEN** the duration of the movement is computed for a card opened after the page is shown, a card open on arrival, and each of them with reduced motion
- **THEN** it is 450 milliseconds for the first, 0 for the second, and 0 for both with reduced motion

#### Scenario: Arrival with a card open (manual)
- **WHEN** `/schedario#<id>` of a recipe filed under `Z` is opened in a new tab, or "← Scheda ricetta" is clicked on a recipe page, and then the area outside the card is clicked
- **THEN** the card is shown at rest at once, with no movement; after the click it slides back towards its tab (leaving the viewport when the tab is below it); manual step in `docs/manual-steps.md`

### Requirement: Card page leaving without movement
Leaving the page while a card is open (a link in the card, Back or Forward to another page) SHALL show the next page at once, with no movement.

#### Scenario: Leaving the page (manual)
- **WHEN** a card is opened from a tab and its "Vai alla ricetta" link is clicked
- **THEN** the recipe page shows at once, with no movement of the card; manual step in `docs/manual-steps.md`

### Requirement: Card reduced motion
When the device asks for reduced motion (`prefers-reduced-motion: reduce`, ADR 0003), nothing SHALL move or fade: the card and the dimming appear and disappear at once, in the same cases.

#### Scenario: Reduced motion (manual)
- **WHEN** reduced motion is emulated (DevTools, Rendering, `prefers-reduced-motion: reduce`), a tab is clicked, then Escape is pressed
- **THEN** the card and the dimming appear at once at rest and disappear at once, with no movement or fade; manual step in `docs/manual-steps.md`

### Requirement: Card index box and scroll
The page SHALL show the box of index cards seen from above, the dividers and the recipe tabs standing in it from `A` at the top to `Z` at the bottom, in the paper cookbook look of ADR 0003 (the custom properties of `src/app.css`). The page scrolls vertically in the normal way (mouse wheel, finger), with no scroll effect.

#### Scenario: Box and scroll (manual)
- **WHEN** `/schedario` is opened at 1280 pixels wide with recipes under several letters and scrolled with the mouse wheel
- **THEN** it reads as a box of index cards seen from above, in a plain wood-coloured frame with a plain light cream inside (no pattern), the inside lighter than the chest drawing's cream and still distinct from the page background; dividers `A` to `Z` from top to bottom with each recipe's tab, its index part in bold, coloured by diet like its card; the page scrolls normally with no effect; manual step in `docs/manual-steps.md`

### Requirement: Divider tab position
The tab of each divider SHALL be shifted horizontally by a fraction of the travel (the divider's width minus the tab's width) equal to the letter's index in `A`–`Z` divided by 25: `A` flush with the left edge, `Z` flush with the right edge, and the same distance between the tabs of consecutive letters. The travel SHALL come from the layout, with no fixed maximum shift.

#### Scenario: Fraction of each letter
- **WHEN** `/schedario` is requested
- **THEN** the divider `A` carries the fraction 0, `B` 1/25, `N` 13/25 and `Z` 1, and every fraction is the previous one plus 1/25

#### Scenario: Other letter
- **WHEN** the helper that gives the fraction receives a character not in `A`–`Z`
- **THEN** it returns 0 (tab at the left edge)

#### Scenario: Tabs spread across the divider (manual)
- **WHEN** `/schedario` is opened at 360 and at 1280 pixels wide
- **THEN** the tab of `A` touches the left end of its divider's line and the tab of `Z` its right end, the tabs in between go from left to right with equal steps, and no tab leaves the divider or makes the page scroll sideways; manual step in `docs/manual-steps.md`

#### Scenario: Follows the width (manual)
- **WHEN** the window is resized from 1280 to 360 pixels while `/schedario` is open
- **THEN** `A` stays at the left end and `Z` at the right end, with equal steps between, with no reload
