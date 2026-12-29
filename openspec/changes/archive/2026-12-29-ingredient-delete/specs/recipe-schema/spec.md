## MODIFIED Requirements

### Requirement: Ingredient version
`ingredient` SHALL have the required integer column `version`, 1 by default, which grows by one at every saved edit. An ingredient added or restored from the site SHALL start at a random series number times 1,000,000, plus 1, as a recipe; those already stored or imported are of series 0. The migration that added the column SHALL NOT drop or recreate any table.

#### Scenario: Existing database
- **WHEN** the migrations are applied to a database that holds ingredients with months, origins, allergens and photos, used by recipes
- **THEN** each ingredient has `version` 1 and no other row or value has changed

#### Scenario: Growing
- **WHEN** an ingredient is added from the site and then edited twice
- **THEN** its `version` is s × 1,000,000 + 1, then + 2, then + 3, with the same series s of at least 1

#### Scenario: Added again
- **WHEN** an unused ingredient is added, deleted and added again
- **THEN** the two have different series

## ADDED Requirements

### Requirement: Deleted ingredient mark
`ingredient` SHALL have the required boolean column `deleted`, false by default. The migration that adds it SHALL NOT drop or recreate any table.

#### Scenario: Existing database with the mark
- **WHEN** the migrations are applied to a database that holds ingredients used by recipes
- **THEN** no ingredient is deleted and no other row or value has changed
