## MODIFIED Requirements

### Requirement: Addition saved in the database
Saving an addition SHALL write to the database the recipe with its tools, lines and steps in the order of the draft, and each ingredient it creates with its months, origin and allergens. Texts are stored trimmed, skipped optional answers as null, groups only for a list that is grouped. The rows SHALL be the ones the first load would write for the same content, except a recipe's `version` (capability `recipe-schema`).

#### Scenario: Recipe with a new ingredient
- **WHEN** a recipe "Torta al limone" with the lines `aglio` 2 `g` and the new "Peperoncino" and two steps is saved
- **THEN** the database has the recipe `torta-al-limone`, its two lines and two steps in order and the ingredient `peperoncino`, and `/schedario`, `/ricette/torta-al-limone` and `/ingredienti/peperoncino` show them at the next request

#### Scenario: Ingredient alone
- **WHEN** the ingredient "Zenzero" with the months 11 and 12 and the origins `CN`, `IN` is saved
- **THEN** the database has `zenzero` with those months and the origins in that order, and no recipe is added

#### Scenario: Same rows as the first load
- **WHEN** a draft with every optional answer, groups on both lists and texts with spaces around them is saved, and the YAML of the same draft is loaded into another empty database
- **THEN** the rows of the added items are equal in the two databases, the recipe's `version` aside

#### Scenario: Groups not used
- **WHEN** a recipe with `lines_grouped: false` is posted with a `group` on a line
- **THEN** the stored line has no group
