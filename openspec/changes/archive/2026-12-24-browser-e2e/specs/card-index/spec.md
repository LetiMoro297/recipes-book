# Spec Delta

## MODIFIED Requirements

### Requirement: Card opening
Clicking a tab SHALL show the index card of that recipe over the box and change the address to `/schedario#<id>`, adding one entry to the browser history; the box stays under it and is not scrolled. The card SHALL be a modal dialog labelled by the recipe title. Opening and closing move as defined in "Card opening animation" and "Card closing animation"; the page and the box appear with no animation.

#### Scenario: Open, Back, Forward (manual)
- **WHEN** `/schedario` is opened, a tab is clicked, then Back, then Forward are pressed
- **THEN** after the click the card is shown over the box and the address is `/schedario#<id>`; after Back the card is gone and the address is `/schedario`, with the box where it was; after Forward the card is shown again; checked by the browser tests (`tests/e2e/browser/`); that the box stays where it was is a manual step in `docs/manual-steps.md`

### Requirement: Card closing by click outside or Escape
While a card is open, a click outside the card SHALL close it: when the card was opened from a tab, as Back does (the history entry of the card is removed, so Forward reopens it and Back from the box does not); when the page was opened at `/schedario#<id>`, the address becomes `/schedario` with no new history entry. The Escape key SHALL close it as a click outside does. While an ingredient card is open (capability `ingredient-card`), the first click or Escape closes only that one.

#### Scenario: Click outside and Escape (manual)
- **WHEN** a card is opened from a tab and the area outside the card is clicked, then another card is opened and Escape is pressed, then Back is pressed
- **THEN** each card closes, the address is `/schedario`, and the last Back leaves the card index (it reopens no card); a click inside the card does not close it; checked by the browser tests (`tests/e2e/browser/`)

#### Scenario: Ingredient card first (manual)
- **WHEN** a recipe card and an ingredient card are open and Escape is pressed twice; then both are opened again and the dimmed area is clicked twice
- **THEN** each first action closes only the ingredient card and each second one the recipe card, ending at `/schedario`; checked by the browser tests (`tests/e2e/browser/`)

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
- **THEN** the card of that recipe is shown open over the box; after the click the card is gone, the address is `/schedario` and Back leaves the card index; the card shown open is checked by the browser tests (`tests/e2e/browser/`); closing it from that address is a manual step in `docs/manual-steps.md`

#### Scenario: Unknown id (manual)
- **WHEN** `/schedario#nope` is opened
- **THEN** the box is shown with no card open; checked by the browser tests (`tests/e2e/browser/`)
