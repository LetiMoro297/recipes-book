## MODIFIED Requirements

### Requirement: Opening and closing the card
Clicking a tab SHALL show the index card of that recipe over the box and change the address to `/schedario#<id>`, adding one entry to the browser history; the box stays under it and is not scrolled. While a card is open:
- the browser's Back button closes it (the address returns to `/schedario`);
- a click outside the card closes it: when the card was opened from a tab, as Back does (the history entry of the card is removed, so Forward reopens it and Back from the box does not); when the page was opened at `/schedario#<id>`, the address becomes `/schedario` with no new history entry;
- the Escape key closes it as a click outside does;
- the back button (capability `back-button`), shown inside the dialog above the dimming, closes it as a click outside does.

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
