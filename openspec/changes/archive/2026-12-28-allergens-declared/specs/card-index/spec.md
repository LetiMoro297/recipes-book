## MODIFIED Requirements

### Requirement: Card parts
The index card SHALL show, in this order from top to bottom: the recipe title as its heading; the photo; the ingredients; the times; the tools; the difficulty; the course name; the allergens; the link to the recipe page. Each part is defined in the requirements that follow. It SHALL NOT show the servings, the source, the description, the steps or the notes. A part with no data leaves no label or empty space behind.

#### Scenario: Full card
- **WHEN** the card of a recipe with a photo, two ingredients, a cooking time, two tools and an ingredient with allergens is rendered
- **THEN** the title, the photo, "Ingredienti", "Preparazione", "Cottura", "Strumenti", "Difficoltà", the course name, "Allergeni" and "Vai alla ricetta" appear in this order in its HTML

#### Scenario: Parts left out without data
- **WHEN** a recipe has no photo, no `cook_minutes`, no tools and every ingredient declared without allergens
- **THEN** the card has no `img` element and contains neither "Cottura", "Strumenti", "Allergeni" nor "Allergeni incompleti"

#### Scenario: Not on the card
- **WHEN** a recipe with servings 4, the source "Nonna Maria", the description "Pasta veloce.", the step "Bollire l'acqua." and the notes "Si conserva due giorni." is rendered as a card
- **THEN** the card contains none of "Persone", "Nonna Maria", "Pasta veloce.", "Bollire l'acqua." and "Si conserva due giorni."

## ADDED Requirements

### Requirement: Card incomplete allergens warning
When ingredients of the recipe have allergens not stated, the index card SHALL show, in the place of the allergens (after their line, if any), the same warning as the recipe page, with the same names in the same order.

#### Scenario: Card of an incomplete recipe
- **WHEN** a recipe uses one ingredient with `milk` and "Sale", not stated
- **THEN** its card lists "Latte" under "Allergeni", then "Allergeni incompleti: non indicati per Sale.", then the link "Vai alla ricetta"

#### Scenario: Complete recipe
- **WHEN** every ingredient has allergens or is declared without
- **THEN** the card has no "Allergeni incompleti"
