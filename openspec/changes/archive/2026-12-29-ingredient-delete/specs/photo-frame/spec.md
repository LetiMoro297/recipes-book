## MODIFIED Requirements

### Requirement: Photo frame position
The photo (or its placeholder) of the recipe page and of the ingredient page SHALL be centred horizontally at the top of the page content, in a frame that keeps the ratio of its page (4:3 for the recipe, 1:1 for the ingredient). Both pages SHALL get this layout from the one component `src/lib/PhotoFrame.svelte`. The page of a deleted ingredient (capability `ingredient-delete`) has no frame.

#### Scenario: One component for both pages
- **WHEN** the recipe page and the ingredient page are read
- **THEN** both render `PhotoFrame.svelte` (ratios `4 / 3` and `1 / 1`) and neither sets a width or height on the photo itself
