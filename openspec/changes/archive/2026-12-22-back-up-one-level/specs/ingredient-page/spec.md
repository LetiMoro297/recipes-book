## MODIFIED Requirements

### Requirement: Page order
The page SHALL present these parts, in this order from top to bottom: the photo, the category with the diet badge, the name and the description, the cost, the season, the origin, the allergens, the recipes using the ingredient. A part that the requirements below say is not shown leaves no heading, label or empty space behind.

#### Scenario: Full ingredient
- **WHEN** an ingredient with a photo, a description, months, origin, allergens and one recipe is requested over HTTP
- **THEN** in the HTML the photo, the category, the `h1`, the description, the cost, the season, the origin, the allergens and the recipes section appear in this order
