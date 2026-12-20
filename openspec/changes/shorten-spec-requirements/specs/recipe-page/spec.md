## REMOVED Requirements

### Requirement: Recipe page route
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Course and diet
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Ingredients
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Servings control
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## MODIFIED Requirements

### Requirement: Ingredient groups
When the ingredient lines of a recipe have groups, the page SHALL show, under "Ingredienti", the lines in the order written, with the group name as a subheading (`h3`) before the first line and before every line whose group differs from the previous line's. Lines are shown as in "Ingredient lines", and the servings control rescales every line whatever its group. Without groups the lines show no subheading.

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

## ADDED Requirements

### Requirement: Recipe page served
The site SHALL serve, at `/ricette/<id>` (the path of `recipePath(id)`), a page for every recipe of the database. The data comes from the database filled by the content import, read on every request. An id that is not in the database SHALL answer HTTP 404 with the site's not-found page. The `<title>` is "<title> – Ricettario collaborativo" (`pageTitle` of the recipe title) and the recipe title is the only `h1` of the page.

#### Scenario: Existing recipe
- **WHEN** the recipe `pasta-aglio-olio` titled "Pasta aglio e olio" exists and `GET /ricette/pasta-aglio-olio` is requested over HTTP
- **THEN** the answer is HTTP 200, the `<title>` is "Pasta aglio e olio – Ricettario collaborativo", the page has one `h1` with "Pasta aglio e olio" and the site header

#### Scenario: Unknown recipe
- **WHEN** `GET /ricette/nope` is requested and no recipe `nope` exists
- **THEN** the answer is HTTP 404 with the page "Pagina non trovata" and the site header

#### Scenario: Reflects the database
- **WHEN** the content import changes the title of the recipe while the server runs and the page is requested again
- **THEN** the page shows the new title without restarting the server

### Requirement: Recipe page text escaping
All text from the content (title, description, source, notes, ingredient names and notes, tool names, steps) SHALL be shown on the recipe page as text: markup in it is escaped.

#### Scenario: Texts are text
- **WHEN** a recipe is titled `Pane & <burro>` with the description `<b>buono</b>`, a step `Mescolare <i>piano</i>` and an ingredient note `a <cubetti>`
- **THEN** the page shows them literally and the HTML contains them escaped (`&amp;`, `&lt;`), not as markup

### Requirement: Course and diet badge
Below the photo the page SHALL show the name of the recipe's course (from the courses list, not its id) and, for the diets `vegan` and `vegetarian`, a badge with the feminine label of the diet capitalised from `src/lib/labels.ts` ("Vegana", "Vegetariana"). For the diet `none` it SHALL show no badge text.

#### Scenario: Vegan recipe
- **WHEN** a recipe of course "Primo" whose ingredients are all `vegan` is requested
- **THEN** the HTML contains "Primo", a badge "Vegana", and the page root has `data-diet="vegan"`

#### Scenario: Vegetarian recipe
- **WHEN** a recipe has one `vegetarian` ingredient and the others `vegan`
- **THEN** the HTML contains a badge "Vegetariana" and `data-diet="vegetarian"`, and no "Vegana"

#### Scenario: Other recipe
- **WHEN** a recipe has at least one ingredient with diet `none`
- **THEN** the HTML contains neither "Vegana" nor "Vegetariana", has `data-diet="none"`, and still shows the course

### Requirement: Recipe diet derivation
The diet of a recipe SHALL be derived from its ingredient lines, as the recipe has no diet field: `vegan` when every ingredient of the recipe is `vegan`; otherwise `vegetarian` when every ingredient is `vegan` or `vegetarian`; otherwise `none`.

#### Scenario: Same ingredient on two lines
- **WHEN** a recipe uses one `vegan` ingredient on two lines
- **THEN** its diet is `vegan`

### Requirement: Recipe diet accent
The page SHALL carry the diet code in a `data-diet` attribute on its root element, and the page's diet accent (the badge, and a rule or border of the page) SHALL use the colours `--diet-<code>` and `--diet-<code>-soft` of the site stylesheet, exactly as the ingredient page does, so that all three diets, `none` included, are colour-coded.

#### Scenario: Accent colours (manual)
- **WHEN** three recipes with the three diets are opened
- **THEN** the accent of each page is green for vegan, lighter green and warm yellow for vegetarian, terracotta for none, and they are told apart at a glance; manual step in `README.md`

### Requirement: Ingredient lines
The page SHALL show the heading "Ingredienti" followed by the ingredient lines of the recipe in the order written. Each line shows, in this order, the name of the ingredient as a link to `ingredientPath(id)`, then its quantity and unit, then its note in smaller text. The same ingredient on two lines is shown on two lines.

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

### Requirement: Ingredient line without quantity or unit
A line without quantity SHALL show only the name (and the note). A line with a quantity and no unit SHALL show the quantity alone ("Uova 2").

#### Scenario: Line without quantity
- **WHEN** a line has only the ingredient `sale` ("Sale")
- **THEN** it shows the linked name "Sale" and no quantity, no unit

#### Scenario: Quantity without unit
- **WHEN** a line has the ingredient `uova` ("Uova") and quantity 2
- **THEN** it shows "Uova" and "2" with no unit

### Requirement: Quantity format
The quantity SHALL be written with the Italian decimal comma. From 10 up it is rounded to a whole number; from 0,1 to below 10 it is rounded to one decimal; below 0,1 it is rounded to two decimals, never to less than 0,01, so a positive quantity never shows as 0. Halves round up, and trailing zeros after the comma are not shown ("2", not "2,0").

#### Scenario: Quantity format
- **WHEN** the quantities 500, 12,5, 9,96, 1,5, 2,04, 0,25, 0,05 and 0,004 are formatted
- **THEN** they are shown "500", "13", "10", "1,5", "2", "0,3", "0,05" and "0,01"

### Requirement: Unit singular and plural
The unit SHALL be written as its `name` when the quantity as displayed is at most 1, and as its `plural` when it is above 1; a unit without `plural` always shows its `name`.

#### Scenario: Unit singular and plural
- **WHEN** the unit `spicchio` (plural `spicchi`) is shown with the quantities 1, 0,5, 1,5, 2 and 6, and the unit `g` (no plural) with 1 and 500
- **THEN** the texts are "1 spicchio", "0,5 spicchio", "1,5 spicchi", "2 spicchi", "6 spicchi", "1 g" and "500 g"

#### Scenario: Plural follows the displayed quantity
- **WHEN** a quantity of 1,04 of the unit `spicchio` is shown
- **THEN** the quantity is displayed "1" and the unit is "spicchio"

### Requirement: Servings control field
Next to the heading "Ingredienti" the page SHALL show a control labelled "Persone" made of a "−" button, a numeric text field and a "+" button, whose value is the recipe's `servings` when the page is first shown. The value ranges from 1 to 99: "−" is disabled at 1 or less and "+" at 99 or more; the buttons change the value by 1.

#### Scenario: Server-rendered default
- **WHEN** a recipe for 4 servings with the line `pasta` 500 `g` is requested over HTTP
- **THEN** the HTML has the control labelled "Persone" with a field of value 4, a "−" and a "+" button, and the line "500 g"

#### Scenario: Limits in the markup
- **WHEN** a recipe for 1 serving and a recipe for 99 servings are requested over HTTP
- **THEN** in the first the "−" button is disabled and the "+" button is not; in the second the "+" button is disabled and the "−" button is not

#### Scenario: Controls (manual)
- **WHEN** the page of a recipe for 4 servings is opened in a browser and "+" is clicked, then "−" twice, then 3 is typed in the field and Enter pressed, then the field is emptied and focus leaves it, then `0` is typed and Enter pressed, then `150` is typed and focus leaves the field
- **THEN** the field reads 5, 4, 3 and the quantities follow each value live; after emptying, `0` and `150` the field returns to 3; "−" is disabled at 1 and "+" at 99; manual step in `README.md`

### Requirement: Servings field input
The field SHALL accept only digits (any other character typed or pasted is dropped). While the field holds a valid value (1 to 99) the quantities follow it live. When the field loses focus or Enter is pressed and it is empty, zero or above 99, its value is reverted to the last valid value. The page SHALL reach this state with no request to the server.

#### Scenario: Valid and invalid values (checked on the pure functions)
- **WHEN** the field text is committed with last valid value 4 and the text is `6`, `99`, `1`, ``, `0`, `100` or `007`
- **THEN** the results are 6, 99, 1, 4, 4, 4 and 7

#### Scenario: Digits only (checked on the pure functions)
- **WHEN** the text `1a2-3` is filtered
- **THEN** the result is `123`

### Requirement: Servings rescaling
Every quantity SHALL be rescaled by `servings / recipe servings`: the shown quantity is `quantity × servings ÷ recipe servings`, then formatted and paired with its unit as in "Quantity format" and "Unit singular and plural". At the recipe's own servings the quantities are those written in the recipe. Lines without quantity do not change. The chosen value is not kept: opening the page again, or another recipe, starts at that recipe's own servings.

#### Scenario: Rescaling (checked on the pure functions)
- **WHEN** a recipe for 4 servings has the lines 500 g, 6 `spicchio`, 1 `spicchio` and 0,5 `cucchiaino`, and the value is 2, then 8, then 6
- **THEN** the lines read "250 g", "3 spicchi", "0,5 spicchio", "0,3 cucchiaino"; then "1000 g", "12 spicchi", "2 spicchi", "1 cucchiaino"; then "750 g", "9 spicchi", "1,5 spicchi", "0,8 cucchiaino"

### Requirement: Servings server rendering
The server SHALL render the page with the recipe's own servings and quantities, so that without JavaScript the page is complete and readable (the control then has no effect).

#### Scenario: Without JavaScript (manual)
- **WHEN** the page is opened in a browser with JavaScript disabled
- **THEN** it shows the recipe's own servings and quantities, complete and readable; manual step in `README.md`
