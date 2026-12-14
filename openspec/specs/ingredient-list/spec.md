# ingredient-list Specification

## Purpose
Defines the ingredient list `/ingredienti`: every imported ingredient in Italian alphabetical order, each a link to its ingredient page.
## Requirements
### Requirement: Ingredient list page
The site SHALL serve at `/ingredienti` (`ingredientsPath`, capability `site-urls`) a page listing every ingredient of the database (its name) as a link to its ingredient page, `/ingredienti/<id>` (`ingredientPath(id)`). The data comes from the database filled by the content import, read on every request. The `<title>` is "Ingredienti – Ricettario collaborativo" and the page has one visible `h1`, "Ingredienti". When the database holds no ingredient, the page SHALL show "Nessun ingrediente." instead of the list. The page has the site header and the menu (capability `site-menu`) and no back link. Ingredient names are shown as text: markup in them is escaped.

#### Scenario: Page served
- **WHEN** the database holds the ingredients `aglio` ("Aglio") and `olio` ("Olio") and `GET /ingredienti` is requested over HTTP
- **THEN** the answer is HTTP 200, the `<title>` is "Ingredienti – Ricettario collaborativo", the page has exactly one `h1`, "Ingredienti", without the class `sr-only`, and lists a link to `/ingredienti/aglio` showing "Aglio" then a link to `/ingredienti/olio` showing "Olio"

#### Scenario: Links are served
- **WHEN** a link of the list is requested over HTTP
- **THEN** the answer is HTTP 200 with that ingredient's page

#### Scenario: Empty database
- **WHEN** the database holds no ingredient and `GET /ingredienti` is requested
- **THEN** the answer is HTTP 200, the page shows "Nessun ingrediente." and has no link to `/ingredienti/`

#### Scenario: Reflects the database
- **WHEN** the content import adds an ingredient while the server runs and `/ingredienti` is requested again
- **THEN** the list shows it without restarting the server

#### Scenario: Names are text
- **WHEN** an ingredient is named `Sale & <pepe>`
- **THEN** the list shows the name literally and the HTML contains it escaped (`&amp;`, `&lt;`), not as markup

#### Scenario: No back link
- **WHEN** `GET /ingredienti` is requested
- **THEN** the page content has no back link (no "←")

### Requirement: Ingredient list order
The list SHALL be sorted by name in Italian alphabetical order, ignoring case; accents sort with their base letter. Ingredients whose names compare equal are ordered by id.

#### Scenario: Case and accents
- **WHEN** the ingredients are named "Zucca", "banana", "Aglio" and "àcini"
- **THEN** the list shows "àcini", "Aglio", "banana", "Zucca"

### Requirement: Ingredient list look
The page SHALL follow the paper cookbook look of ADR 0003 (the custom properties of `src/app.css`, system fonts only, nothing from another origin) in the content column. At 360 pixels wide the list is readable without zooming with no horizontal scrolling; at 1280 pixels it stays in the centred column.

#### Scenario: Nothing from outside
- **WHEN** `GET /ingredienti` is requested over HTTP
- **THEN** every `href`, `src` and CSS `url(...)` found in its HTML is relative or on the same origin

#### Scenario: Phone and desktop (manual)
- **WHEN** `/ingredienti` is opened at 360 and at 1280 pixels wide with many ingredients
- **THEN** at 360 px the names are readable without zooming and there is no horizontal scrolling; at 1280 px the list stays in the centred column; manual step in `README.md`
