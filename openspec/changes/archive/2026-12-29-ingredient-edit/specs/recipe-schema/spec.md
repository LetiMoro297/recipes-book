## ADDED Requirements

### Requirement: Ingredient version
`ingredient` SHALL have the required integer column `version`, 1 by default, which grows by one at every saved edit of the ingredient. The migration that adds it SHALL NOT drop or recreate any table.

#### Scenario: Existing database
- **WHEN** the migrations are applied to a database that holds ingredients with months, origins, allergens and photos, used by recipes
- **THEN** each ingredient has `version` 1 and no other row or value has changed

#### Scenario: Growing
- **WHEN** an ingredient is added and then edited twice
- **THEN** its `version` is 1, then 2, then 3
