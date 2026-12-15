## REMOVED Requirements

### Requirement: Ingredient list look
**Reason**: its rules were the removed ADR 0003 decisions (system fonts only, nothing from another origin, phone first and a limited-width column on desktop); the look itself is re-stated below.
**Migration**: "Ingredient list appearance".

## ADDED Requirements

### Requirement: Ingredient list appearance
The page SHALL follow the paper cookbook look of ADR 0003 (the custom properties of `src/app.css`) in the content column.

#### Scenario: Look (manual)
- **WHEN** `/ingredienti` is opened at 1280 pixels wide with many ingredients
- **THEN** the names are listed in the cookbook palette, as links in the content column; manual step in `README.md`
