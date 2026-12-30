## ADDED Requirements

### Requirement: Delete and restore an ingredient flow
The browser tests SHALL, as the owner and at both widths, delete an ingredient used by a recipe, see the recipe incomplete and restore the ingredient by adding it again. Ingredient and recipe SHALL be their own, so that neither a retry nor another project meets an earlier attempt.

#### Scenario: Deleted and restored
- **WHEN** the owner presses "Elimina" on the ingredient page, confirms after reading the warning, opens the recipe, follows the missing name, and then adds the ingredient again with the wizard
- **THEN** the list opens without it; the recipe shows the warning and the triangles and its schedario card is light red; the name leads to "Ingrediente mancante!"; after the addition warning, triangles and red are gone
