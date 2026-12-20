## REMOVED Requirements

### Requirement: URL scheme
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: URL paths
The site SHALL use these paths, where `<id>` is the content id of the recipe or ingredient (only lowercase letters, digits and hyphens, so it needs no escaping): `/ricette/<id>` for a recipe page, `/ingredienti/<id>` for an ingredient page, `/schedario` for the card index and `/schedario#<id>` for the card index with the card of recipe `<id>` open.

#### Scenario: Paths built
- **WHEN** `recipePath('pasta-aglio-olio')`, `ingredientPath('aglio')` and `cardPath('pasta-aglio-olio')` are called and `cardIndexPath` is read
- **THEN** they are `/ricette/pasta-aglio-olio`, `/ingredienti/aglio`, `/schedario#pasta-aglio-olio` and `/schedario`

### Requirement: URL builders
The code SHALL build these paths only through the shared functions and constants of `src/lib/urls.ts` (`recipePath(id)`, `ingredientPath(id)`, `cardIndexPath`, `cardPath(id)`), usable by server and client code, which every page uses for its links.

#### Scenario: Home uses them
- **WHEN** `GET /` is requested
- **THEN** the box link of the home is exactly the string `cardIndexPath`

#### Scenario: Card index uses them
- **WHEN** `GET /schedario` is requested for a database with the recipe `torta`
- **THEN** the tab of `torta` links to exactly the string returned by `cardPath('torta')`

### Requirement: URL paths served
The recipe page (capability `recipe-page`), the ingredient page (capability `ingredient-page`) and the card index (capability `card-index`) SHALL be served at their paths.

#### Scenario: Ingredient path is served
- **WHEN** the recipe page of `pasta-aglio-olio` links to `/ingredienti/aglio` for an imported ingredient and that link is requested over HTTP
- **THEN** the answer is HTTP 200 with the ingredient page

#### Scenario: Recipe path is served
- **WHEN** the ingredient page of `aglio` links to `/ricette/aglio-olio` for an imported recipe using it and that link is requested over HTTP
- **THEN** the answer is HTTP 200 with the recipe page

#### Scenario: Card index path is served
- **WHEN** the box link of the home, `/schedario`, is requested over HTTP
- **THEN** the answer is HTTP 200 with the card index page
