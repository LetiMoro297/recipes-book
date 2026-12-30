## MODIFIED Requirements

### Requirement: Ingredient list content
The site SHALL serve at `/ingredienti` (`ingredientsPath`, capability `site-urls`) a page listing every ingredient of the database that is not deleted (its name) as a link to its ingredient page, `/ingredienti/<id>` (`ingredientPath(id)`). The data is read from the database on every request. With no ingredient to list, the page SHALL show "Nessun ingrediente." instead of the list.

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

#### Scenario: One deleted
- **WHEN** the database holds `olio` and the deleted `aglio`
- **THEN** the list has only "Olio"
