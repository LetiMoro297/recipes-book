## MODIFIED Requirements

### Requirement: Another ingredient replaces the card
While an ingredient card is open, clicking an ingredient name SHALL show that ingredient in it: there is never more than one ingredient card. Clicking the name of the ingredient already shown leaves it open. A deleted ingredient's name is followed as a link instead (see "Ingredient card opening").

#### Scenario: Replace (manual)
- **WHEN** "Aglio" is clicked, then "Pasta", then "Pasta" again
- **THEN** one ingredient card is shown: "Aglio", then "Pasta", still "Pasta"; checked by the browser tests (`tests/e2e/browser/`)

### Requirement: Ingredient card opening
Where there is room (see "Room for the ingredient card"), a plain click or Enter on an ingredient name of the recipe card on `/schedario`, or of the ingredient lines of a recipe page, SHALL open that ingredient's card instead of following the link. The address and the history do not change. A modified or middle click does what the browser does with a link. A deleted ingredient's name SHALL open no card: the link is followed.

#### Scenario: Open from the card index (manual)
- **WHEN** at 1280 pixels wide a recipe card is open on `/schedario` and the ingredient "Aglio" is clicked
- **THEN** the card of "Aglio" appears to the right of the recipe card, the recipe card does not move, the address is still `/schedario#<id>`; checked by the browser tests (`tests/e2e/browser/`)

#### Scenario: Open from the recipe page (manual)
- **WHEN** at 1280 pixels wide the ingredient "Aglio" is clicked on a recipe page
- **THEN** the card of "Aglio" appears to the right of the page column, the page is not dimmed and does not move or scroll, the address is unchanged; the card beside the column, no scroll and the address are checked by the browser tests (`tests/e2e/browser/`); that the page is not dimmed and does not move is a manual step in `docs/manual-steps.md`

#### Scenario: Modified click (manual)
- **WHEN** an ingredient name is clicked with Cmd (or Ctrl) held
- **THEN** the full ingredient page opens in a new tab and no ingredient card appears; manual step in `docs/manual-steps.md`

#### Scenario: Plain links in the server HTML
- **WHEN** a recipe page is requested over HTTP
- **THEN** each ingredient name is a link to `/ingredienti/<id>` and the HTML has no ingredient card; without JavaScript the links work

#### Scenario: Missing ingredient
- **WHEN** at 1280 pixels wide the name of a deleted ingredient is clicked on a recipe page
- **THEN** its page with "Ingrediente mancante!" opens and no card shows
