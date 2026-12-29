# recipe-page Specification

## Purpose
Defines the recipe page `/ricette/<id>`: the parts shown, in order, the servings control that rescales the quantities, the unit plurals and the look.
## Requirements
### Requirement: Page order
The page SHALL present these parts, in this order from top to bottom: the missing-ingredient warning (capability `ingredient-delete`); the photo; the course with the diet badge; the title and the description; the difficulty; the times; the inventor; the link; the author; the allergens; the ingredients with the servings control; the tools; the steps; the notes. A part that the requirements below say is not shown leaves no heading, label or empty space behind.

#### Scenario: Full recipe
- **WHEN** a recipe with a photo, a description, a cooking time, an inventor, a link, notes, an ingredient with allergens, two tools and two steps is requested over HTTP
- **THEN** in the HTML the photo, the course, the `h1`, the description, the difficulty, the times, "Ideatore", "Link", "Autore", the allergens, the "Ingredienti" heading with the "Persone" control, the "Strumenti" heading, the "Procedimento" heading and the notes appear in this order

### Requirement: Photo
The page SHALL show the recipe's photo at the top, as an image whose source is `photoPath('recipes', …)`, cropped to a landscape 4:3 frame (`object-fit: cover`), with the recipe title as its alternative text; the frame's position and size follow the capability `photo-frame`. A recipe without photo SHALL show a decorative placeholder in the same frame, drawn with CSS or inline SVG, hidden from assistive technology, with no `img` element.

#### Scenario: With a photo
- **WHEN** the recipe `pasta` has a photo and its page is requested
- **THEN** the HTML has an `img` with `src="/foto/ricette/pasta"` and the recipe title as `alt`, and that URL answers HTTP 200

#### Scenario: Without a photo
- **WHEN** the recipe `torta` has no photo and its page is requested
- **THEN** the HTML has no `img` element and has the placeholder (hidden from assistive technology)

#### Scenario: Landscape crop (manual)
- **WHEN** a landscape and a portrait photo are put on two recipes and their pages are opened at 360 and 1280 pixels wide
- **THEN** both photos are shown in a 4:3 landscape frame, filling it and cropped; manual step in `docs/manual-steps.md`

### Requirement: Title and description
The page SHALL show the recipe's title as a serif heading (`h1`) and its description as a paragraph below it.

#### Scenario: Title and description
- **WHEN** the recipe is titled "Pasta aglio e olio" with the description "Pasta veloce."
- **THEN** the HTML has the `h1` "Pasta aglio e olio" followed by a paragraph "Pasta veloce."

### Requirement: Difficulty
The page SHALL show the difficulty (1 to 5) as five small icons drawn in inline SVG, of which as many as the level are filled and the others dimmed. The icons SHALL be hidden from assistive technology and the page SHALL contain, for them, the text "Difficoltà N su 5" (N the level).

#### Scenario: Levels
- **WHEN** recipes of difficulty 1, 3 and 5 are requested
- **THEN** their pages show 1, 3 and 5 filled icons out of 5 and the texts "Difficoltà 1 su 5", "Difficoltà 3 su 5" and "Difficoltà 5 su 5"

#### Scenario: Dimming (manual)
- **WHEN** a recipe of difficulty 2 is opened
- **THEN** the first two icons are clearly stronger than the other three, which are dimmed but still visible; manual step in `docs/manual-steps.md`

### Requirement: Times
The page SHALL show the preparation time under the label "Preparazione" and, only when the recipe has a cooking time (`cook_minutes` present, even 0), the cooking time under the label "Cottura". A time in minutes is written "N min" below 60 minutes and, from 60 minutes, "H h" when the minutes are a whole number of hours, otherwise "H h M min" (hours without leading zero, `M` the remaining minutes).

#### Scenario: Minutes format
- **WHEN** the times 0, 5, 59, 60, 90, 120 and 135 minutes are written
- **THEN** they are "0 min", "5 min", "59 min", "1 h", "1 h 30 min", "2 h" and "2 h 15 min"

#### Scenario: Preparation and cooking
- **WHEN** a recipe has `prep_minutes` 15 and `cook_minutes` 90
- **THEN** the page shows "Preparazione" with "15 min" and "Cottura" with "1 h 30 min"

#### Scenario: No cooking
- **WHEN** a recipe has no `cook_minutes`
- **THEN** the page shows "Preparazione" and the HTML does not contain the label "Cottura"

### Requirement: Allergens
When at least one ingredient of the recipe, deleted ones aside, has allergens, the page SHALL show, under the label "Allergeni", the Italian names from `src/lib/labels.ts` of the union of those allergens, each once, in the order of the EU list of `src/lib/content-codes.ts`. Without allergens the line, with its label, is not shown, unless an ingredient is missing: then the label stands with the triangle of capability `ingredient-delete`.

#### Scenario: Union in EU order
- **WHEN** one ingredient has the allergens `[milk]`, another `[gluten, milk]`, and a third `[eggs]`
- **THEN** the page lists "Glutine", "Uova", "Latte", each once

#### Scenario: No allergens
- **WHEN** every ingredient of the recipe is declared without allergens
- **THEN** the HTML contains neither the label "Allergeni" nor "Allergeni incompleti"

#### Scenario: Missing ingredient and no allergens
- **WHEN** the only ingredient with allergens of a recipe is deleted
- **THEN** the page shows "Allergeni" with the triangle and no allergen name

### Requirement: Tools
When the recipe has tools, the page SHALL show the heading "Strumenti" and the names of the tools (from the tools list, not the ids) in the order written. Without tools the heading is not shown.

#### Scenario: Tools in order
- **WHEN** a recipe has the tools `pentola` ("Pentola") then `forno` ("Forno")
- **THEN** the page shows "Strumenti" and then "Pentola" before "Forno"

#### Scenario: No tools
- **WHEN** a recipe has no tool
- **THEN** the HTML does not contain "Strumenti"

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

### Requirement: Page look
The page SHALL follow the paper cookbook look of ADR 0003: it SHALL use the custom properties of `src/app.css` (palette, fonts, diet colours) instead of repeating colour values. The visually hidden text utility `.sr-only` SHALL be defined once, in `src/app.css`, and used by both the ingredient and the recipe page.

#### Scenario: One definition of the hidden text style
- **WHEN** `src/app.css` and the pages are read
- **THEN** `.sr-only` is defined in `src/app.css` and in no page component

#### Scenario: Look and layout (manual)
- **WHEN** the page is opened at 1280 pixels wide
- **THEN** it has the cream background, warm brown text and serif heading of the site, and the ingredients and the servings control are readable and usable; manual step in `docs/manual-steps.md`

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
- **THEN** the ingredient subheadings and the bold step group names stand out from the lines and steps, and the step numbers stay aligned with their text; manual step in `docs/manual-steps.md`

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
All text from the content (title, description, source, link, author, notes, ingredient names and notes, tool names, steps) SHALL be shown on the recipe page as text: markup in it is escaped.

#### Scenario: Texts are text
- **WHEN** a recipe is titled `Pane & <burro>` with the description `<b>buono</b>`, the author `<i>Anna</i>`, a step `Mescolare <i>piano</i>` and an ingredient note `a <cubetti>`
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
The diet of a recipe SHALL be derived from its ingredient lines, as the recipe has no diet field, leaving out deleted ingredients (capability `ingredient-delete`): `vegan` when every other ingredient is `vegan`; otherwise `vegetarian` when every one is `vegan` or `vegetarian`; otherwise `none`. With no ingredient left it is `none`.

#### Scenario: Same ingredient on two lines
- **WHEN** a recipe uses one `vegan` ingredient on two lines
- **THEN** its diet is `vegan`

#### Scenario: Only deleted ingredients
- **WHEN** every ingredient of a recipe is deleted
- **THEN** its diet is `none`

### Requirement: Recipe diet accent
The page SHALL carry the diet code in a `data-diet` attribute on its root element, and the page's diet accent (the badge, and a rule or border of the page) SHALL use the colours `--diet-<code>` and `--diet-<code>-soft` of the site stylesheet, exactly as the ingredient page does, so that all three diets, `none` included, are colour-coded.

#### Scenario: Accent colours (manual)
- **WHEN** three recipes with the three diets are opened
- **THEN** the accent of each page is green for vegan, lighter green and warm yellow for vegetarian, terracotta for none, and they are told apart at a glance; manual step in `docs/manual-steps.md`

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
- **THEN** the field reads 5, 4, 3 and the quantities follow each value live; after emptying, `0` and `150` the field returns to 3; "−" is disabled at 1 and "+" at 99; manual step in `docs/manual-steps.md`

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
- **THEN** it shows the recipe's own servings and quantities, complete and readable; manual step in `docs/manual-steps.md`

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

### Requirement: Origin and notes
The page SHALL show the recipe's author under the label "Autore"; its `source`, when present, under "Ideatore"; its `link`, when present, under "Link", as a link whose text is the address's host without `www.`, opening in a new tab with `rel="noopener noreferrer"`; its notes, when present, under "Note" at the bottom, after the steps, keeping line breaks. Without a value, its label is not shown.

#### Scenario: Both present
- **WHEN** a recipe has the author "Anna", the source "Nonna Maria", the link `https://www.example.com/ricette/pasta` and the notes "Si conserva due giorni."
- **THEN** the page shows "Ideatore" with "Nonna Maria", "Link" with a link to that address reading `example.com` (`target="_blank"`, `rel="noopener noreferrer"`), "Autore" with "Anna", and "Note" with the notes after the steps

#### Scenario: Both absent
- **WHEN** a recipe has no source, no link and no notes
- **THEN** the page shows "Autore" and the HTML contains none of "Ideatore", "Link", "Note" or "Fonte" as a label

### Requirement: Incomplete allergens warning
When ingredients of the recipe, deleted ones aside, have allergens not stated, the page SHALL show, where the allergens belong (after their line, if any), the warning of `site-labels` naming each such ingredient once, in Italian alphabetical order. It is in the server HTML.

#### Scenario: Beside known allergens
- **WHEN** a recipe uses "Latte intero" (`milk`), and "Uova" in two groups and "Pasta", both not stated
- **THEN** the page lists "Latte" under "Allergeni" and then shows "Allergeni incompleti: non indicati per Pasta, Uova."

#### Scenario: No known allergen
- **WHEN** a recipe uses "Sale", not stated, and ingredients declared without allergens
- **THEN** the page shows no "Allergeni" list and shows "Allergeni incompleti: non indicati per Sale."

### Requirement: Edit link
For who can edit, the recipe page SHALL show a link "Modifica" to `/modifica/ricetta/<id>/riepilogo`, on the line of the course and the diet badge. For anyone else the page SHALL have no such link and no empty space in its place.

#### Scenario: By level
- **WHEN** the page of `torta` is requested by users with the levels `read`, `add` and `edit`, and by the owner
- **THEN** only the last two get the link, with `href="/modifica/ricetta/torta/riepilogo"`

#### Scenario: Look and phone (manual)
- **WHEN** the page of a recipe with a diet badge is opened by an editor at 360 and at 1280 pixels wide
- **THEN** the link is easy to tap and nothing overflows; manual step in `docs/manual-steps.md`

