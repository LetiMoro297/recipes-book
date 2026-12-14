## ADDED Requirements

### Requirement: Ingredient list path
The site SHALL serve the ingredient list (capability `ingredient-list`) at `/ingredienti`. The code SHALL build this path only through the shared constant `ingredientsPath` of `src/lib/urls.ts`, usable by server and client code, which every link to the list uses.

#### Scenario: Path built
- **WHEN** `ingredientsPath` is read
- **THEN** it is `/ingredienti`

#### Scenario: Ingredient list path is served
- **WHEN** `GET /ingredienti` is requested over HTTP
- **THEN** the answer is HTTP 200 with the ingredient list page
