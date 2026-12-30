## MODIFIED Requirements

### Requirement: Tab diet colour
The tab SHALL carry the recipe's diet code (derived as on the recipe page, capability `recipe-page`) in a `data-diet` attribute and be coloured with the colours of that diet (`--diet-<code>`, `--diet-<code>-soft`), like the recipe's card. With a missing ingredient it is light red instead (capability `ingredient-delete`).

#### Scenario: Diet colour
- **WHEN** three recipes are vegan, vegetarian and with an ingredient of diet `none`
- **THEN** their tabs carry `data-diet="vegan"`, `data-diet="vegetarian"` and `data-diet="none"`

### Requirement: Card parts
The index card SHALL show, in this order from top to bottom: the recipe title as its heading; the photo; the ingredients; the times; the tools; the difficulty; the course name; the allergens; the link to the recipe page. Each part is defined in the requirements that follow. It SHALL NOT show the servings, the source, the description, the steps or the notes. A part with no data leaves no label or empty space behind, except "Allergeni" with a missing ingredient (see "Card course and allergens").

#### Scenario: Full card
- **WHEN** the card of a recipe with a photo, two ingredients, a cooking time, two tools and an ingredient with allergens is rendered
- **THEN** the title, the photo, "Ingredienti", "Preparazione", "Cottura", "Strumenti", "Difficoltà", the course name, "Allergeni" and "Vai alla ricetta" appear in this order in its HTML

#### Scenario: Parts left out without data
- **WHEN** a recipe has no photo, no `cook_minutes`, no tools and every ingredient declared without allergens
- **THEN** the card has no `img` element and contains neither "Cottura", "Strumenti", "Allergeni" nor "Allergeni incompleti"

#### Scenario: Not on the card
- **WHEN** a recipe with servings 4, the source "Nonna Maria", the description "Pasta veloce.", the step "Bollire l'acqua." and the notes "Si conserva due giorni." is rendered as a card
- **THEN** the card contains none of "Persone", "Nonna Maria", "Pasta veloce.", "Bollire l'acqua." and "Si conserva due giorni."

### Requirement: Card course and allergens
The card SHALL show the course name. When at least one ingredient, deleted ones aside, has allergens, it SHALL show the label "Allergeni" and the Italian names of the union of those allergens, each once, in the EU order (as on the recipe page). With a missing ingredient the label is there, with the triangle of capability `ingredient-delete`, also without allergens.

#### Scenario: Allergens in EU order
- **WHEN** one ingredient has the allergens `[milk]`, another `[gluten, milk]` and a third `[eggs]`
- **THEN** the card lists "Glutine", "Uova", "Latte" in this order, each once

#### Scenario: Missing ingredient and no allergens
- **WHEN** the only ingredient with allergens of a recipe is deleted
- **THEN** its card shows "Allergeni" with the triangle and no allergen name

### Requirement: Card incomplete allergens warning
When ingredients of the recipe, deleted ones aside, have allergens not stated, the index card SHALL show, in the place of the allergens (after their line, if any), the same warning as the recipe page, with the same names in the same order.

#### Scenario: Card of an incomplete recipe
- **WHEN** a recipe uses one ingredient with `milk` and "Sale", not stated
- **THEN** its card lists "Latte" under "Allergeni", then "Allergeni incompleti: non indicati per Sale.", then the link "Vai alla ricetta"

#### Scenario: Complete recipe
- **WHEN** every ingredient has allergens or is declared without
- **THEN** the card has no "Allergeni incompleti"

### Requirement: Card paper look
The card SHALL look like a real paper index card: a visible border and a paper texture, with its background in the soft colour of the recipe's diet (`--diet-<code>-soft`) and its accents in the strong one (`--diet-<code>`), carrying the diet code in a `data-diet` attribute. With a missing ingredient, background and accents are light red instead (capability `ingredient-delete`).

#### Scenario: Diet of the card
- **WHEN** the cards of a vegan, a vegetarian and an other recipe are rendered
- **THEN** they carry `data-diet="vegan"`, `data-diet="vegetarian"` and `data-diet="none"`

### Requirement: Card link colour
The text of the link "Vai alla ricetta →" SHALL be the dark shade of the card's colour (`--accent-ink`): that of the recipe's diet, or the red one with a missing ingredient. Its contrast on the card's soft colour (`--accent-soft`) SHALL be at least 4.5:1 for each of the three diets and for the red.

#### Scenario: Link colour
- **WHEN** the styles of the recipe card are read
- **THEN** the colour of the link to the recipe is `var(--accent-ink)`

#### Scenario: Contrast for the three diets
- **WHEN** `--diet-<code>-ink` and `--diet-<code>-soft` of each of the three diets are read from `src/app.css` and the WCAG contrast ratio of the first on the second is computed
- **THEN** each ratio is at least 4.5
