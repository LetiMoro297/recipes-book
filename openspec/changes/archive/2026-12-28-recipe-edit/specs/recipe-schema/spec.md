## ADDED Requirements

### Requirement: Recipe version
`recipe` SHALL have the required integer column `version`, 1 by default, which grows by one at every saved edit of the recipe. The migration that adds it SHALL NOT drop or recreate any table.

#### Scenario: Existing database
- **WHEN** the migrations are applied to a database that holds recipes with lines, steps, tools and photos
- **THEN** each recipe has `version` 1 and no other row or value has changed

#### Scenario: Growing
- **WHEN** a recipe is added and then edited twice
- **THEN** its `version` is 1, then 2, then 3
