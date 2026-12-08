## MODIFIED Requirements

### Requirement: Page order
The page SHALL present these parts, in this order from top to bottom: the back link (capability `site-layout`); the photo; the course with the diet badge; the title and the description; the difficulty; the times; the source; the allergens; the ingredients with the servings control; the tools; the steps; the notes. A part that the requirements below say is not shown leaves no heading, label or empty space behind. The layout is mobile first and stays within the site's content column.

#### Scenario: Full recipe
- **WHEN** a recipe with a photo, a description, a cooking time, a source, notes, an ingredient with allergens, two tools and two steps is requested over HTTP
- **THEN** in the HTML the back link, the photo, the course, the `h1`, the description, the difficulty, the times, the source, the allergens, the "Ingredienti" heading with the "Persone" control, the "Strumenti" heading, the "Procedimento" heading and the notes appear in this order
