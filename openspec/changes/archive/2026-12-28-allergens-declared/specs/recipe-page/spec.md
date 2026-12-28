## MODIFIED Requirements

### Requirement: Allergens
When at least one ingredient of the recipe has allergens, the page SHALL show, under the label "Allergeni", the Italian names from `src/lib/labels.ts` of the union of the allergens of its ingredients, each once, in the order of the EU list of `src/lib/content-codes.ts`. Without allergens the line, with its label, is not shown.

#### Scenario: Union in EU order
- **WHEN** one ingredient has the allergens `[milk]`, another `[gluten, milk]`, and a third `[eggs]`
- **THEN** the page lists "Glutine", "Uova", "Latte", each once

#### Scenario: No allergens
- **WHEN** every ingredient of the recipe is declared without allergens
- **THEN** the HTML contains neither the label "Allergeni" nor "Allergeni incompleti"

## ADDED Requirements

### Requirement: Incomplete allergens warning
When ingredients of the recipe have allergens not stated, the page SHALL show, where the allergens belong (after their line, if any), the warning of `site-labels` naming each such ingredient once, in Italian alphabetical order. It is in the server HTML.

#### Scenario: Beside known allergens
- **WHEN** a recipe uses "Latte intero" (`milk`), and "Uova" in two groups and "Pasta", both not stated
- **THEN** the page lists "Latte" under "Allergeni" and then shows "Allergeni incompleti: non indicati per Pasta, Uova."

#### Scenario: No known allergen
- **WHEN** a recipe uses "Sale", not stated, and ingredients declared without allergens
- **THEN** the page shows no "Allergeni" list and shows "Allergeni incompleti: non indicati per Sale."
