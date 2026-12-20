## REMOVED Requirements

### Requirement: Ingredient list page
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: Ingredient list content
The site SHALL serve at `/ingredienti` (`ingredientsPath`, capability `site-urls`) a page listing every ingredient of the database (its name) as a link to its ingredient page, `/ingredienti/<id>` (`ingredientPath(id)`). The data comes from the database filled by the content import, read on every request. When the database holds no ingredient, the page SHALL show "Nessun ingrediente." instead of the list.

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

### Requirement: Ingredient list page layout
The `<title>` of the ingredient list page SHALL be "Ingredienti – Ricettario collaborativo" and the page SHALL have one visible `h1`, "Ingredienti". The page has the site header and the menu (capability `site-menu`) and no back link. Ingredient names are shown as text: markup in them is escaped.

#### Scenario: Names are text
- **WHEN** an ingredient is named `Sale & <pepe>`
- **THEN** the list shows the name literally and the HTML contains it escaped (`&amp;`, `&lt;`), not as markup

#### Scenario: No back link
- **WHEN** `GET /ingredienti` is requested
- **THEN** the page content has no back link (no "←")
