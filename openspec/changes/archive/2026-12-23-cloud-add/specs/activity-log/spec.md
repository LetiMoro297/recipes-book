# Spec Delta

## ADDED Requirements

### Requirement: Added recipes are recorded
Every recipe added from the site SHALL add one entry with the time, the user who added it and the id of the recipe, written together with the recipe. A refused or failed save SHALL add none, and neither SHALL an ingredient, alone or created with a recipe.

#### Scenario: Recipe added
- **WHEN** "zoe" saves the recipe "Torta al limone" with a new ingredient
- **THEN** the log has one new entry, with "zoe" as author and `torta-al-limone`

#### Scenario: Nothing recorded
- **WHEN** a recipe is refused because its id exists, and an ingredient is added alone
- **THEN** the log has no new entry
