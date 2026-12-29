## MODIFIED Requirements

### Requirement: Page order
The page SHALL present these parts, in this order from top to bottom: the missing-ingredient warning (capability `ingredient-delete`); the photo; the course with the diet badge; the title and the description; the difficulty; the times; the inventor; the link; the author; the allergens; the ingredients with the servings control; the tools; the steps; the notes. A part that the requirements below say is not shown leaves no heading, label or empty space behind.

#### Scenario: Full recipe
- **WHEN** a recipe with a photo, a description, a cooking time, an inventor, a link, notes, an ingredient with allergens, two tools and two steps is requested over HTTP
- **THEN** in the HTML the photo, the course, the `h1`, the description, the difficulty, the times, "Ideatore", "Link", "Autore", the allergens, the "Ingredienti" heading with the "Persone" control, the "Strumenti" heading, the "Procedimento" heading and the notes appear in this order

### Requirement: Allergens
When at least one ingredient of the recipe, deleted ones aside, has allergens, the page SHALL show, under the label "Allergeni", the Italian names from `src/lib/labels.ts` of the union of those allergens, each once, in the order of the EU list of `src/lib/content-codes.ts`. Without allergens the line, with its label, is not shown, unless an ingredient is missing: then the label stands with the triangle of capability `ingredient-delete`.

#### Scenario: Union in EU order
- **WHEN** one ingredient has the allergens `[milk]`, another `[gluten, milk]`, and a third `[eggs]`
- **THEN** the page lists "Glutine", "Uova", "Latte", each once

#### Scenario: No allergens
- **WHEN** every ingredient of the recipe is declared without allergens
- **THEN** the HTML contains neither the label "Allergeni" nor "Allergeni incompleti"

#### Scenario: Missing ingredient and no allergens
- **WHEN** the only ingredient with allergens of a recipe is deleted
- **THEN** the page shows "Allergeni" with the triangle and no allergen name

### Requirement: Incomplete allergens warning
When ingredients of the recipe, deleted ones aside, have allergens not stated, the page SHALL show, where the allergens belong (after their line, if any), the warning of `site-labels` naming each such ingredient once, in Italian alphabetical order. It is in the server HTML.

#### Scenario: Beside known allergens
- **WHEN** a recipe uses "Latte intero" (`milk`), and "Uova" in two groups and "Pasta", both not stated
- **THEN** the page lists "Latte" under "Allergeni" and then shows "Allergeni incompleti: non indicati per Pasta, Uova."

#### Scenario: No known allergen
- **WHEN** a recipe uses "Sale", not stated, and ingredients declared without allergens
- **THEN** the page shows no "Allergeni" list and shows "Allergeni incompleti: non indicati per Sale."

### Requirement: Recipe diet derivation
The diet of a recipe SHALL be derived from its ingredient lines, as the recipe has no diet field, leaving out deleted ingredients (capability `ingredient-delete`): `vegan` when every other ingredient is `vegan`; otherwise `vegetarian` when every one is `vegan` or `vegetarian`; otherwise `none`. With no ingredient left it is `none`.

#### Scenario: Same ingredient on two lines
- **WHEN** a recipe uses one `vegan` ingredient on two lines
- **THEN** its diet is `vegan`

#### Scenario: Only deleted ingredients
- **WHEN** every ingredient of a recipe is deleted
- **THEN** its diet is `none`
