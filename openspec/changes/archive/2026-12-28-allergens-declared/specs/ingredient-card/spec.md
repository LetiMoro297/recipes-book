## MODIFIED Requirements

### Requirement: Ingredient card content
The ingredient card SHALL show, top to bottom: the name as heading; the photo, if any, with the name as alternative text; the category name; the diet badge ("Vegano" or "Vegetariano" only); the cost as on the ingredient page; "Allergeni" with their value as on the ingredient page; the link "Vai all'ingrediente →" (arrow hidden from assistive technology) to `ingredientPath(id)`. It SHALL NOT show description, season, origin or recipes.

#### Scenario: Full ingredient (checked on the component)
- **WHEN** the card of a vegetarian ingredient of category "Latticini", with a photo, cost `medium`, allergens `[milk]`, a description, months, origin and a recipe is rendered
- **THEN** its HTML has, in order, the name, an `img` with source `/foto/ingredienti/<id>`, "Latticini", "Vegetariano", "Costo medio", "Allergeni" with "Latte" and the link "Vai all'ingrediente" to `/ingredienti/<id>`, and none of the description, the season, "Origine" or the recipe

#### Scenario: Parts without data (checked on the component)
- **WHEN** the card of an ingredient of diet `none` with no photo, declared without allergens, is rendered
- **THEN** it has no `img`, no placeholder and no diet badge, and shows "Allergeni" with "Nessuno"

#### Scenario: Not stated (checked on the component)
- **WHEN** the card of an ingredient with allergens not stated is rendered
- **THEN** it shows "Allergeni" with "non indicato"

#### Scenario: Link to the full page (manual)
- **WHEN** "Vai all'ingrediente" is clicked
- **THEN** the full ingredient page is shown, and the browser's Back returns to the recipe with no ingredient card; checked by the browser tests (`tests/e2e/browser/`)
