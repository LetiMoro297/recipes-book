## MODIFIED Requirements


### Requirement: Recipes using the ingredient
At the bottom the page SHALL list the recipes that use the ingredient. When there is at least one, it SHALL be a native collapsible section (`<details>`), closed by default, whose summary is "Ricette con questo ingrediente (N)" with N the number of recipes, containing a link to `recipePath(id)` for each recipe, showing its title. A recipe appears once even when the ingredient is on several of its lines. The links are in Italian alphabetical order of the titles, ignoring case; accents sort with their base letter; recipes whose titles compare equal are ordered by id. When no recipe uses the ingredient, the page SHALL show the text "Nessuna ricetta usa ancora questo ingrediente." instead of the section.

#### Scenario: Recipes listed
- **WHEN** the recipes `zuppa` ("Zuppa") and `aglio-olio` ("Pasta aglio e olio") use the ingredient `aglio`, and its page is requested
- **THEN** the HTML has a `<details>` without the `open` attribute, with summary "Ricette con questo ingrediente (2)", and inside links to `/ricette/aglio-olio` ("Pasta aglio e olio") then `/ricette/zuppa` ("Zuppa")

#### Scenario: Several lines of one recipe
- **WHEN** one recipe has the ingredient on two of its lines
- **THEN** the summary says "(1)" and the recipe is linked once

#### Scenario: Other recipes not listed
- **WHEN** a recipe does not use the ingredient
- **THEN** it is not in the list

#### Scenario: No recipe
- **WHEN** no recipe uses the ingredient
- **THEN** the HTML shows "Nessuna ricetta usa ancora questo ingrediente." and contains neither a `<details>` nor a link to `/ricette/`

#### Scenario: Collapsed by default (manual)
- **WHEN** the page of an ingredient with recipes is opened in a browser
- **THEN** only the summary is visible; a click opens the list and a second click closes it; manual step in `README.md`

