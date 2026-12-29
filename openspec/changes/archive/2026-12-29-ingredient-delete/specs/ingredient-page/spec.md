## MODIFIED Requirements

### Requirement: Ingredient page served
The site SHALL serve, at `/ingredienti/<id>` (the path of `ingredientPath(id)`), a page for every ingredient of the database. The data is read on every request. An unknown id SHALL answer HTTP 404 with the not-found page. The `<title>` is "<name> – Ricettario collaborativo" (`pageTitle`) and the name is the only `h1`. A deleted ingredient gets instead the screen of capability `ingredient-delete`, with the same `<title>`, and no other requirement of this capability applies to it.

#### Scenario: Existing ingredient
- **WHEN** the ingredient `aglio` named "Aglio" exists and `GET /ingredienti/aglio` is requested over HTTP
- **THEN** the answer is HTTP 200, the `<title>` is "Aglio – Ricettario collaborativo", the page has one `h1` with "Aglio" and the site header

#### Scenario: Unknown ingredient
- **WHEN** `GET /ingredienti/nope` is requested and no ingredient `nope` exists
- **THEN** the answer is HTTP 404 with the page "Pagina non trovata" and the site header

#### Scenario: Reflects the database
- **WHEN** the content import changes the name of the ingredient while the server runs and the page is requested again
- **THEN** the page shows the new name without restarting the server

#### Scenario: Deleted ingredient
- **WHEN** the deleted ingredient `aglio` named "Aglio" is requested
- **THEN** the answer is HTTP 200, the `<title>` is "Aglio – Ricettario collaborativo" and the only `h1` is "Ingrediente mancante!"
