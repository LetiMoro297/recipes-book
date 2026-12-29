# ingredient-card Specification

## Purpose
A small card about an ingredient, opened beside the recipe card or the recipe page where there is room: when it opens, what it shows and how it closes.
## Requirements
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

### Requirement: Room for the ingredient card
There is room when the empty space to the right of the content is at least 18rem (288 px): the content is the recipe card (32rem) on `/schedario` and the page column (42rem) on a recipe page, both centred. Without room, as on phones, the ingredient name SHALL be a plain link to the full ingredient page.

#### Scenario: Room (checked on the pure function)
- **WHEN** room is computed with a root font size of 16 px for the viewport widths 1088 and 1087 with a content of 32rem, and 1248 and 1247 with a content of 42rem
- **THEN** the results are yes, no, yes, no

#### Scenario: Narrow screen (manual)
- **WHEN** at 360 pixels wide, and on a recipe page at 1100 pixels wide, an ingredient name is clicked
- **THEN** the full ingredient page is shown; checked by the browser tests (`tests/e2e/browser/`)

#### Scenario: Window narrowed while open (manual)
- **WHEN** an ingredient card is open and the window is narrowed until there is no room
- **THEN** the ingredient card closes, a recipe card stays open, and the arrow of a recipe page is back to full colour; manual step in `docs/manual-steps.md`

### Requirement: Ingredient card content
The ingredient card SHALL show, top to bottom: the name as heading; the photo, if any, with the name as alternative text; the category name; the diet badge ("Vegano" or "Vegetariano" only); the cost as on the ingredient page; "Allergeni" with their value as on the ingredient page; the link "Vai all'ingrediente →" (arrow hidden from assistive technology) to `ingredientPath(id)`. It SHALL NOT show description, season, origin or recipes.

#### Scenario: Full ingredient (checked on the component)
- **WHEN** the card of a vegetarian ingredient of category "Latticini", with a photo, cost `medium`, allergens `[milk]`, a description, months, origin and a recipe is rendered
- **THEN** its HTML has, in order, the name, an `img` with source `/foto/ingredienti/<id>`, "Latticini", "Vegetariano", "Costo medio", "Allergeni" with "Latte" and the link "Vai all'ingrediente" to `/ingredienti/<id>`, and none of the description, the season, "Origine" or the recipe

#### Scenario: Parts without data (checked on the component)
- **WHEN** the card of an ingredient of diet `none` with no photo, declared without allergens, is rendered
- **THEN** it has no `img`, no placeholder and no diet badge, and shows "Allergeni" with "Nessuno"

#### Scenario: Not stated (checked on the component)
- **WHEN** the card of an ingredient with allergens not stated is rendered
- **THEN** it shows "Allergeni" with "non indicato"

#### Scenario: Link to the full page (manual)
- **WHEN** "Vai all'ingrediente" is clicked
- **THEN** the full ingredient page is shown, and the browser's Back returns to the recipe with no ingredient card; checked by the browser tests (`tests/e2e/browser/`)

### Requirement: Ingredient card look
The ingredient card SHALL look like the recipe card: the same paper, border and ruled lines in the colours of the ingredient's diet (`data-diet`), and the photo taped on with sticky tape. It fits the viewport, scrolls inside when taller, and covers neither the recipe card, the page column nor the back arrow.

#### Scenario: Look (manual)
- **WHEN** at 1280 by 720 pixels ingredients of the three diets, one with a photo and many allergens, are opened from a recipe card and from a recipe page
- **THEN** each reads as a paper card in its diet colour, matching the recipe card, and hides nothing of the recipe card, the column or the arrow; manual step in `docs/manual-steps.md`

### Requirement: Another ingredient replaces the card
While an ingredient card is open, clicking an ingredient name SHALL show that ingredient in it: there is never more than one ingredient card. Clicking the name of the ingredient already shown leaves it open. A deleted ingredient's name is followed as a link instead (see "Ingredient card opening").

#### Scenario: Replace (manual)
- **WHEN** "Aglio" is clicked, then "Pasta", then "Pasta" again
- **THEN** one ingredient card is shown: "Aglio", then "Pasta", still "Pasta"; checked by the browser tests (`tests/e2e/browser/`)

### Requirement: Ingredient card closing
A click outside the ingredient card (other than on an ingredient name or the faded arrow), or Escape, SHALL close it. On a recipe page the click still does what it was for. It also closes when the page or the recipe card under it goes away.

#### Scenario: Click and Escape on a recipe page (manual)
- **WHEN** an ingredient card is open and a click is made inside it, then "+" of the servings is clicked; it is opened again and Escape is pressed
- **THEN** the inner click closes nothing; "+" closes it and raises the servings; Escape closes it; checked by the browser tests (`tests/e2e/browser/`)

#### Scenario: Back with both cards open (manual)
- **WHEN** an ingredient card is open over `/schedario`, the browser's Back is pressed, then Forward
- **THEN** Back closes both cards; Forward reopens only the recipe card; checked by the browser tests (`tests/e2e/browser/`)

### Requirement: Ingredient card accessibility
The ingredient card SHALL be a non-modal region labelled by the ingredient name. Opening it moves focus to it; closing it with Escape returns focus to the ingredient name it was opened from.

#### Scenario: Keyboard (manual)
- **WHEN** an ingredient name is focused with Tab, Enter is pressed, then Escape
- **THEN** focus is on the ingredient card after Enter and back on the name after Escape; manual step in `docs/manual-steps.md`

### Requirement: Ingredient card link colour
The text of the link "Vai all'ingrediente →" SHALL be the dark shade of the ingredient's diet colour (`--accent-ink`), with a contrast of at least 4.5:1 on the card's soft colour (`--accent-soft`) for each of the three diets.

#### Scenario: Link colour
- **WHEN** the styles of the ingredient card are read
- **THEN** the colour of the link to the ingredient is `var(--accent-ink)`

#### Scenario: Contrast for the three diets
- **WHEN** `--diet-<code>-ink` and `--diet-<code>-soft` of each of the three diets are read from `src/app.css` and the WCAG contrast ratio of the first on the second is computed
- **THEN** each ratio is at least 4.5

