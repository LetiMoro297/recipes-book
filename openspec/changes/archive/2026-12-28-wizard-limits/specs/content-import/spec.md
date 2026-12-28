## MODIFIED Requirements

### Requirement: Type and range checks
The import SHALL report as errors: a value of the wrong type (text where a number is expected, a number or mapping where a text is expected, a number not whole where a whole one is expected, a quantity not finite); a number out of range (`servings` outside 1–30, `prep_minutes` or `cook_minutes` outside 0–2880, `difficulty` outside 1–5, `quantity` 0 or negative, a month outside 1–12); a value outside an enumeration (`cost`, `diet`, an allergen code).

#### Scenario: Ranges and types
- **WHEN** recipes have `servings: 0`, `difficulty: 6`, `prep_minutes: -5`, `servings: 2.5`, `servings: "4"` or `quantity: 1/2` (text) or `quantity: 0`
- **THEN** each is reported as an error on its line

#### Scenario: Upper limits
- **WHEN** recipes have `servings: 31`, `servings: 1e20`, `prep_minutes: 2881` or `cook_minutes: 2881`
- **THEN** each is reported as an error on its line

#### Scenario: At the limits
- **WHEN** a recipe has `servings: 30`, `prep_minutes: 2880` and `cook_minutes: 2880`
- **THEN** it is imported with these values
