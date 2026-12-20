## MODIFIED Requirements

### Requirement: Ingredient lines
The page SHALL show the heading "Ingredienti" followed by the ingredient lines of the recipe in Italian alphabetical order of the ingredient name (see "Ingredient order in groups"), not in the order written. Each line shows, in this order, the name of the ingredient as a link to `ingredientPath(id)`, then its quantity and unit, then its note in smaller text. The same ingredient on two lines is shown on two lines.

#### Scenario: Line with quantity and unit
- **WHEN** a recipe has the lines `aglio` 6 `spicchio` and `pasta` 500 `g`
- **THEN** the lines show "Aglio" linked to `/ingredienti/aglio` with "6 spicchi", and "Pasta" linked to `/ingredienti/pasta` with "500 g", in this order

#### Scenario: Line parts in order
- **WHEN** a line has the ingredient "Cipolla", quantity 1, unit `g` and note "tritata"
- **THEN** in the HTML the name "Cipolla", then "1 g", then "tritata" appear in this order, the note in an element of its own

#### Scenario: Several lines of one ingredient
- **WHEN** a recipe has the ingredient `aglio` on two lines
- **THEN** the page shows two lines, both with the link to `/ingredienti/aglio`

#### Scenario: Ingredient links are served
- **WHEN** the link of an ingredient line is requested over HTTP
- **THEN** the answer is HTTP 200 with the ingredient page

#### Scenario: Lines written out of order
- **WHEN** a recipe without groups has the lines `aglio` 6 `spicchio`, `pasta` 500 `g`, `uova` 2 with note "sbattute", `sale`, `aglio` 1 `spicchio` with note "tritato" in this order
- **THEN** over HTTP the lines are "Aglio 6 spicchi", "Aglio 1 spicchio tritato", "Pasta 500 g", "Sale", "Uova 2 sbattute" in this order

### Requirement: Ingredient order in groups
The lines of a run SHALL be in Italian alphabetical order of the ingredient name, the order of `byName` in `src/lib/sort.ts` (ignoring case and accents): under each subheading when the ingredient lines have groups, in the whole list when they have none. The groups, and the subheadings that come back after another group, keep the order written; lines with the same name keep the order written. The steps and the shopping list are not affected.

#### Scenario: Unsorted lines in two groups
- **WHEN** a recipe has the lines `zucchero`, `farina`, `burro` in the group `Impasto`, then `vaniglia`, `uova` in the group `Crema`
- **THEN** the HTML shows the subheading "Impasto", "Burro", "Farina", "Zucchero", the subheading "Crema", "Uova", "Vaniglia" in this order

#### Scenario: Accents and case
- **WHEN** a group has the lines "Zucca", "banana", "Àcini" and "Aglio"
- **THEN** they are shown as "Àcini", "Aglio", "banana", "Zucca"

#### Scenario: Groups keep the order written
- **WHEN** a recipe has the groups `Salsa` (with `sale`), `Base` (with `aglio`) in this order
- **THEN** the subheading "Salsa" comes before "Base", although "Base" is first alphabetically

#### Scenario: Group back after another
- **WHEN** a recipe has `uova`, `burro` in the group `Impasto`, then `sale` in `Crema`, then `farina`, `aglio` in `Impasto`
- **THEN** the page shows "Impasto", "Burro", "Uova", "Crema", "Sale", "Impasto", "Aglio", "Farina": each run is sorted on its own and the runs are not merged

#### Scenario: Same ingredient twice in a group
- **WHEN** a group has `uova` 2, `aglio` 1 and `uova` 3 in this order
- **THEN** the page shows "Aglio 1", "Uova 2", "Uova 3": the two `uova` lines keep the order written

#### Scenario: Quantities and notes follow their line
- **WHEN** the lines of a group are reordered
- **THEN** each line keeps its own link, quantity, unit and note, and the servings control still rescales each of them

#### Scenario: No groups
- **WHEN** a recipe without ingredient groups has the lines `sale`, `aglio` in this order
- **THEN** the page shows "Aglio" before "Sale" and no subheading

#### Scenario: No groups, same ingredient twice
- **WHEN** a recipe without groups has `uova` 2, `aglio` 1 and `uova` 3 in this order
- **THEN** the page shows "Aglio 1", "Uova 2", "Uova 3"

#### Scenario: Steps and shopping list unchanged
- **WHEN** a recipe with ingredient and step groups, whose lines are not in alphabetical order, is requested
- **THEN** the steps and their group names are in the order written, and the shopping list rows are in the order of each ingredient's first line, not sorted

#### Scenario: Sorting function
- **WHEN** the ingredient order helper receives lines in the order `zucchero`, `Àcini`, `burro` and the input array
- **THEN** it returns `Àcini`, `burro`, `zucchero` and leaves the input array unchanged
