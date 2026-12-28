## ADDED Requirements

### Requirement: Ingredient card link colour
The text of the link "Vai all'ingrediente →" SHALL be the dark shade of the ingredient's diet colour (`--accent-ink`), with a contrast of at least 4.5:1 on the card's soft colour (`--accent-soft`) for each of the three diets.

#### Scenario: Link colour
- **WHEN** the styles of the ingredient card are read
- **THEN** the colour of the link to the ingredient is `var(--accent-ink)`

#### Scenario: Contrast for the three diets
- **WHEN** `--diet-<code>-ink` and `--diet-<code>-soft` of each of the three diets are read from `src/app.css` and the WCAG contrast ratio of the first on the second is computed
- **THEN** each ratio is at least 4.5
