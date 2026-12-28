## MODIFIED Requirements

### Requirement: Allergens
The page SHALL always show the label "Allergeni" followed by: the Italian names of the ingredient's allergens, in the order of the EU list of `src/lib/content-codes.ts` whatever the order written; or "Nessuno" when declared without allergens; or "non indicato" when not stated.

#### Scenario: EU order
- **WHEN** the allergens written are `[milk, gluten, eggs]`
- **THEN** the page lists "Glutine", "Uova", "Latte"

#### Scenario: Declared none
- **WHEN** the ingredient is declared without allergens
- **THEN** the page shows "Allergeni" with "Nessuno"

#### Scenario: Not stated
- **WHEN** the ingredient has no allergen and no declaration
- **THEN** the page shows "Allergeni" with "non indicato"

#### Scenario: No allergens
- **WHEN** the ingredient has no allergen row
- **THEN** the HTML still contains the label "Allergeni", with the value of the two scenarios above
