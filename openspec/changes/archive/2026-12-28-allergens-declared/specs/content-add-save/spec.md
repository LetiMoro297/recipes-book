## ADDED Requirements

### Requirement: Allergen declaration saved
Saving SHALL store an ingredient answered "Nessuno" with `no_allergens` true and no allergen row, and one answered with allergens with their rows and `no_allergens` false.

#### Scenario: Two new ingredients of a recipe
- **WHEN** a recipe is saved whose new ingredients answer "Nessuno" and "Latte"
- **THEN** the first has `no_allergens` true and no allergen row, the second has `no_allergens` false and the row `milk`
