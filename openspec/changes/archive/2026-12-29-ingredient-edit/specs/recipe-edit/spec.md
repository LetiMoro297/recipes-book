## MODIFIED Requirements

### Requirement: Edit addresses
`/modifica/ricetta/<id>` SHALL redirect with status 307 to `/modifica/ricetta/<id>/riepilogo`. Below it the screens and entry screens SHALL have the same names as in adding a recipe. An unknown recipe, screen, entry address or kind SHALL answer HTTP 404. Ingredients are in the capability `ingredient-edit`.

#### Scenario: Statuses
- **WHEN** an editor requests, for the existing recipe `torta`, `/modifica/ricetta/torta`, `/modifica/ricetta/torta/title`, `/modifica/ricetta/torta/ingredients/1/quantity`, `/modifica/ricetta/torta/new_ingredients/1/cost`, `/modifica/ricetta/torta/nope`, `/modifica/ricetta/torta/title/1/text`, `/modifica/ricetta/nope/riepilogo` and `/modifica/piatto/torta/riepilogo`
- **THEN** the answers are 307 to the summary, 200, 200, 200, 404, 404, 404 and 404
