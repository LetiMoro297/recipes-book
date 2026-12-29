# site-urls Specification

## Purpose
Defines the URL scheme of the recipe and ingredient pages and the single place in the code that builds those paths.

## Requirements

### Requirement: Ingredient list path
The site SHALL serve the ingredient list (capability `ingredient-list`) at `/ingredienti`. The code SHALL build this path only through the shared constant `ingredientsPath` of `src/lib/urls.ts`, usable by server and client code, which every link to the list uses.

#### Scenario: Path built
- **WHEN** `ingredientsPath` is read
- **THEN** it is `/ingredienti`

#### Scenario: Ingredient list path is served
- **WHEN** `GET /ingredienti` is requested over HTTP
- **THEN** the answer is HTTP 200 with the ingredient list page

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

### Requirement: Paths of adding content
The site SHALL serve the adding of content (capability `site-add-wizard`) at `/aggiungi` for the choice page, `/aggiungi/<kind>` with `<kind>` `ricetta` or `ingrediente`, and `/aggiungi/<kind>/<screen>` for one screen. The paths SHALL be built only through `addPath`, `addFlowPath(kind)` and `addScreenPath(kind, screen)` of `src/lib/urls.ts` (kind `recipe` or `ingredient`), and the kind in a route SHALL be matched by the matcher `addKind`.

#### Scenario: Paths built
- **WHEN** `addPath` is read and `addFlowPath('recipe')`, `addFlowPath('ingredient')` and `addScreenPath('recipe', 'prep_minutes')` are called
- **THEN** they are `/aggiungi`, `/aggiungi/ricetta`, `/aggiungi/ingrediente` and `/aggiungi/ricetta/prep_minutes`

#### Scenario: Kind matcher
- **WHEN** the route matcher `addKind` is given `ricetta`, `ingrediente`, `recipe` and the empty text
- **THEN** it accepts the first two and refuses the others

#### Scenario: Choice page uses them
- **WHEN** `GET /aggiungi` is requested
- **THEN** its two links are exactly `addFlowPath('recipe')` and `addFlowPath('ingredient')`

### Requirement: Paths of the entries of a list
The site SHALL serve the entry screens of a recipe's lists at `/aggiungi/ricetta/<list>/<number>/<field>`, with `<list>` `ingredients` or `steps`, `<number>` the entry's position counted from 1, and `<field>` a field of the entry. The path SHALL be built only through `addEntryPath(kind, list, number, field)` of `src/lib/urls.ts`, and the number in a route SHALL be matched by the matcher `entryNumber`, which accepts a positive whole number of up to three digits without a leading zero.

#### Scenario: Path built
- **WHEN** `addEntryPath('recipe', 'ingredients', 2, 'quantity')` and `addEntryPath('recipe', 'steps', 1, 'text')` are called
- **THEN** they are `/aggiungi/ricetta/ingredients/2/quantity` and `/aggiungi/ricetta/steps/1/text`

#### Scenario: Number matcher
- **WHEN** the route matcher `entryNumber` is given `1`, `12`, `999`, `0`, `01`, `1000`, `-1`, `x` and the empty text
- **THEN** it accepts the first three and refuses the others

### Requirement: Paths of editing content
The site SHALL serve the editing of a recipe at `/modifica/ricetta/<id>`, its screens at `/modifica/ricetta/<id>/<screen>` and its entry screens at `/modifica/ricetta/<id>/<list>/<number>/<field>`. The paths SHALL be built only through `editFlowPath(kind, id)`, `editScreenPath(kind, id, screen)` and `editEntryPath(kind, id, list, number, field)` of `src/lib/urls.ts`.

#### Scenario: Paths built
- **WHEN** `editFlowPath('recipe', 'torta')`, `editScreenPath('recipe', 'torta', 'title')` and `editEntryPath('recipe', 'torta', 'steps', 1, 'text')` are called
- **THEN** they are `/modifica/ricetta/torta`, `/modifica/ricetta/torta/title` and `/modifica/ricetta/torta/steps/1/text`

### Requirement: Paths of editing an ingredient
The site SHALL serve the editing of an ingredient at `/modifica/ingrediente/<id>` and its screens at `/modifica/ingrediente/<id>/<screen>`, built only through `editFlowPath(kind, id)` and `editScreenPath(kind, id, screen)` of `src/lib/urls.ts`.

#### Scenario: Paths built
- **WHEN** `editFlowPath('ingredient', 'aglio')` and `editScreenPath('ingredient', 'aglio', 'name')` are called
- **THEN** they are `/modifica/ingrediente/aglio` and `/modifica/ingrediente/aglio/name`
