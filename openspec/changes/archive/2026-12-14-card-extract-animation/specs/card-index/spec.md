## MODIFIED Requirements

### Requirement: Opening and closing the card
Clicking a tab SHALL show the index card of that recipe over the box and change the address to `/schedario#<id>`, adding one entry to the browser history; the box stays under it and is not scrolled. While a card is open:
- the browser's Back button closes it (the address returns to `/schedario`);
- a click outside the card closes it: when the card was opened from a tab, as Back does (the history entry of the card is removed, so Forward reopens it and Back from the box does not); when the page was opened at `/schedario#<id>`, the address becomes `/schedario` with no new history entry;
- the Escape key closes it as a click outside does.

Opening `/schedario#<id>` directly SHALL show the box with that recipe's card open. An address whose hash is not the id of a recipe in the box (`/schedario#nope`, `/schedario#`) SHALL show the box with no card open. The card SHALL be a modal dialog labelled by the recipe title. Opening and closing move as defined in "Card animation"; the page and the box appear with no animation.

#### Scenario: Card from the address (checked on the pure function)
- **WHEN** the open card is computed for the recipe ids `pasta-aglio-olio` and `torta` from the hashes `#torta`, `#nope`, `#` and the empty hash
- **THEN** the results are `torta`, none, none and none

#### Scenario: Server-rendered box
- **WHEN** `GET /schedario` is requested over HTTP for a database with recipes
- **THEN** the HTML has the box with all the tabs and no open card (the hash is never sent to the server)

#### Scenario: Open, Back, Forward (manual)
- **WHEN** `/schedario` is opened, a tab is clicked, then Back, then Forward are pressed
- **THEN** after the click the card is shown over the box and the address is `/schedario#<id>`; after Back the card is gone and the address is `/schedario`, with the box where it was; after Forward the card is shown again; manual step in `README.md`

#### Scenario: Click outside and Escape (manual)
- **WHEN** a card is opened from a tab and the area outside the card is clicked, then another card is opened and Escape is pressed, then Back is pressed
- **THEN** each card closes, the address is `/schedario`, and the last Back leaves the card index (it reopens no card); a click inside the card does not close it; manual step in `README.md`

#### Scenario: Direct address (manual)
- **WHEN** `/schedario#<id>` of an existing recipe is opened in a new tab and the area outside the card is clicked
- **THEN** the card of that recipe is shown open over the box; after the click the card is gone, the address is `/schedario` and Back leaves the card index; manual step in `README.md`

#### Scenario: Unknown id (manual)
- **WHEN** `/schedario#nope` is opened
- **THEN** the box is shown with no card open; manual step in `README.md`

## ADDED Requirements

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
- **THEN** the card slides out of its tab and back in, with no horizontal scrolling during or after the movement, and the tall card still scrolls inside once at rest; manual step in `README.md`
