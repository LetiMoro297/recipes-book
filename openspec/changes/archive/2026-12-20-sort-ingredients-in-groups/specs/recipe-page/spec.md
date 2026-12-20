## MODIFIED Requirements

### Requirement: Ingredient groups
When the ingredient lines of a recipe have groups, the page SHALL show, under "Ingredienti", the lines grouped as written, with the group name as a subheading (`h3`) before the first line and before every line whose group differs from the previous line's. Lines are shown as in "Ingredient lines", and the servings control rescales every line whatever its group. Without groups the lines show no subheading.

#### Scenario: Subheadings
- **WHEN** a recipe has the lines `farina` and `uova` in the group `Impasto`, then `zucchero` in the group `Crema`
- **THEN** in the HTML the subheading "Impasto", "Farina", "Uova", the subheading "Crema" and "Zucchero" appear in this order, the subheadings as `h3`

#### Scenario: Group back after another
- **WHEN** a recipe has lines with the groups `Impasto`, `Crema` and `Impasto`
- **THEN** the page shows three subheadings, "Impasto", "Crema" and "Impasto", each before its line

#### Scenario: Same ingredient in two groups
- **WHEN** a recipe has `uova` 2 in the group `Impasto` and `uova` 1 in the group `Crema`
- **THEN** the page shows "Uova" with "2" under "Impasto" and "Uova" with "1" under "Crema", both linked to `/ingredienti/uova`

#### Scenario: No groups
- **WHEN** no ingredient line of a recipe has a group
- **THEN** the "Ingredienti" part has no `h3`

#### Scenario: Group names are text
- **WHEN** an ingredient group is `Per la <crema>`
- **THEN** the page shows it literally and the HTML contains it escaped (`&lt;crema&gt;`), not as markup

#### Scenario: Groups look (manual)
- **WHEN** a recipe with ingredient and step groups is opened at 360 and 1280 pixels wide
- **THEN** the ingredient subheadings and the bold step group names stand out from the lines and steps, and the step numbers stay aligned with their text; manual step in `README.md`

### Requirement: Ingredient lines
The page SHALL show the heading "Ingredienti" followed by the ingredient lines of the recipe in the order written, except inside groups (see "Ingredient order in groups"). Each line shows, in this order, the name of the ingredient as a link to `ingredientPath(id)`, then its quantity and unit, then its note in smaller text. The same ingredient on two lines is shown on two lines.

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

## ADDED Requirements

### Requirement: Ingredient order in groups
When the ingredient lines have groups, the lines under each subheading SHALL be in Italian alphabetical order of the ingredient name, the order of `byName` in `src/lib/sort.ts` (ignoring case and accents). The groups, and the subheadings that come back after another group, keep the order written; lines with the same name keep the order written. The steps and the shopping list are not affected. Without groups the lines keep the order written.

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
- **THEN** the page shows "Sale" before "Aglio"

#### Scenario: Steps and shopping list unchanged
- **WHEN** a recipe with ingredient and step groups, whose lines are not in alphabetical order, is requested
- **THEN** the steps and their group names are in the order written, and the shopping list rows are in the order of each ingredient's first line, not sorted

#### Scenario: Sorting function
- **WHEN** the ingredient order helper receives lines in the order `zucchero`, `Àcini`, `burro` and the input array
- **THEN** it returns `Àcini`, `burro`, `zucchero` and leaves the input array unchanged
