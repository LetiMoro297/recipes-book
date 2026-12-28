## ADDED Requirements

### Requirement: Declared absence of allergens
`ingredient` SHALL have the required boolean column `no_allergens`, false by default: true says that the ingredient was declared free of allergens. An ingredient with no `ingredient_allergen` row and `no_allergens` false has allergens "not stated". The migration that adds it SHALL NOT drop or recreate any table.

#### Scenario: Default
- **WHEN** an ingredient is inserted without `no_allergens`
- **THEN** its `no_allergens` is false

#### Scenario: Migrating a database with content
- **WHEN** the migration runs on a database with ingredients, with and without allergens, and recipes using them
- **THEN** every ingredient, allergen row and recipe line is still there, `no_allergens` is false for all, and `PRAGMA foreign_key_check` is empty
