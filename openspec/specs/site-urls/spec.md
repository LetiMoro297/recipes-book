# site-urls Specification

## Purpose
Defines the URL scheme of the recipe and ingredient pages and the single place in the code that builds those paths.
## Requirements

### Requirement: URL scheme
The site SHALL use these paths, where `<id>` is the content id of the recipe or ingredient (only lowercase letters, digits and hyphens, so it needs no escaping): `/ricette/<id>` for a recipe page and `/ingredienti/<id>` for an ingredient page. The code SHALL build these paths only through the shared functions of `src/lib/urls.ts` (`recipePath(id)`, `ingredientPath(id)`), usable by server and client code, which every page uses for its links. The recipe page (capability `recipe-page`) and the ingredient page (capability `ingredient-page`) are served.

#### Scenario: Paths built
- **WHEN** `recipePath('pasta-aglio-olio')` and `ingredientPath('aglio')` are called
- **THEN** they return `/ricette/pasta-aglio-olio` and `/ingredienti/aglio`

#### Scenario: Home uses them
- **WHEN** `GET /` lists a recipe `torta` and an ingredient `aglio`
- **THEN** the links are exactly the strings returned by `recipePath('torta')` and `ingredientPath('aglio')`

#### Scenario: Ingredient path is served
- **WHEN** the home links to `/ingredienti/aglio` for an imported ingredient and that link is requested over HTTP
- **THEN** the answer is HTTP 200 with the ingredient page

#### Scenario: Recipe path is served
- **WHEN** the home links to `/ricette/pasta-aglio-olio` for an imported recipe and that link is requested over HTTP
- **THEN** the answer is HTTP 200 with the recipe page
