## MODIFIED Requirements

### Requirement: Steps
The page SHALL show the heading "Procedimento" followed by the steps of the recipe as numbered lists (`<ol>`), in the order written, numbered 1, 2, 3… across the whole recipe, also without JavaScript. Line breaks inside a step are preserved. When the steps have groups, the group name SHALL be shown in bold above a step only when it differs from the previous step's group (always above the first step).

#### Scenario: Steps in order
- **WHEN** a recipe has the steps "Bollire l'acqua." then "Scolare la pasta.", without groups
- **THEN** the page shows "Procedimento" and one ordered list with "Bollire l'acqua." as first item and "Scolare la pasta." as second, and no group name

#### Scenario: Group shown when it changes
- **WHEN** a recipe has four steps with the groups `Impasto`, `Impasto`, `Cottura` and `Impasto`
- **THEN** in the HTML "Impasto" in bold, step 1, step 2, "Cottura" in bold, step 3, "Impasto" in bold and step 4 appear in this order, and no other group name is shown

#### Scenario: Numbering continues across groups
- **WHEN** the page of that recipe is requested over HTTP
- **THEN** the HTML numbers the steps 1, 2, 3 and 4 (the list holding step 3 starts at 3 and the one holding step 4 starts at 4)

#### Scenario: Group names are text
- **WHEN** a step group is `<b>Cottura</b>`
- **THEN** the page shows it literally and the HTML contains it escaped (`&lt;b&gt;`), not as markup

## ADDED Requirements

### Requirement: Ingredient groups
When the ingredient lines of a recipe have groups, the page SHALL show, under "Ingredienti", the lines in the order written, with the group name as a subheading (`h3`) before the first line and before every line whose group differs from the previous line's. Lines are shown as in "Ingredients", and the servings control rescales every line whatever its group. Without groups the lines show no subheading.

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
