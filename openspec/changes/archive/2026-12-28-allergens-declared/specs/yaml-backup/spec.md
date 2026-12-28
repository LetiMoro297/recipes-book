## ADDED Requirements

### Requirement: Allergen declaration exported
An ingredient declared free of allergens SHALL be exported with `allergens: [none]`; one with allergens not stated SHALL have no `allergens` field.

#### Scenario: The three states
- **WHEN** ingredients with `milk`, declared without allergens and not stated are backed up, and the files imported into an empty database
- **THEN** the files have `allergens: [milk]`, `allergens: [none]` and no `allergens`, and the imported ingredients are in the same three states
