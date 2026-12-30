## ADDED Requirements

### Requirement: Deleted ingredients exported
The backup SHALL export a deleted ingredient as its ingredient file with `deleted: true`, so that the exported folder loads with the same content.

#### Scenario: Round trip
- **WHEN** a database with a deleted ingredient used by a recipe is exported and the folder is loaded into an empty database
- **THEN** the load succeeds, the ingredient is deleted there too and the recipe's lines are the same
