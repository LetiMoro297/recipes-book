## ADDED Requirements

### Requirement: Card link colour
The text of the link "Vai alla ricetta →" SHALL be the dark shade of the recipe's diet colour (`--accent-ink`), with a contrast of at least 4.5:1 on the card's soft colour (`--accent-soft`) for each of the three diets.

#### Scenario: Link colour
- **WHEN** the styles of the recipe card are read
- **THEN** the colour of the link to the recipe is `var(--accent-ink)`

#### Scenario: Contrast for the three diets
- **WHEN** `--diet-<code>-ink` and `--diet-<code>-soft` of each of the three diets are read from `src/app.css` and the WCAG contrast ratio of the first on the second is computed
- **THEN** each ratio is at least 4.5
