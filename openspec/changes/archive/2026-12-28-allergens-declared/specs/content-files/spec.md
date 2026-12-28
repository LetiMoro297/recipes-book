## MODIFIED Requirements

### Requirement: Ingredient origin and allergens
An ingredient file SHALL accept the optional fields `origin` (ISO 3166-1 alpha-2 country codes in capital letters, real countries, no repetition, order kept) and `allergens` (either allergen codes of `src/lib/content-codes.ts`, no repetition, or `[none]` alone: no allergens). Without `allergens` they are not stated.

#### Scenario: Origin and allergens
- **WHEN** an ingredient file has `origin` with `IT` then `FR` and `allergens` with `milk`
- **THEN** after the import the ingredient has the origins `IT` then `FR` in the order written, the allergen `milk` and `no_allergens` false

#### Scenario: Declared none
- **WHEN** an ingredient file has `allergens: [none]`
- **THEN** after the import it has no allergen row and `no_allergens` true

#### Scenario: Not stated
- **WHEN** an ingredient file has no `allergens`
- **THEN** after the import it has no allergen row and `no_allergens` false

#### Scenario: None with an allergen
- **WHEN** an ingredient file has `allergens: [none, milk]`
- **THEN** the import reports an error on the line of `allergens` and writes nothing
