# shopping-list Specification

## Purpose
Defines the shopping list of a recipe with ingredient groups: the button that opens it, how its rows add up the ingredient lines at the chosen servings, how the sheet closes and how it looks.
## Requirements
### Requirement: Shopping list button
The recipe page SHALL show a button with the text "Lista della spesa" preceded by the emoji 🛒 (hidden from assistive technology) only when the ingredient lines of the recipe have groups. It is right-aligned directly under the heading row "Ingredienti" and opens the shopping list sheet, also without JavaScript. Without groups the HTML has neither the button nor the sheet.

#### Scenario: Recipe with groups
- **WHEN** a recipe whose ingredient lines have the groups `Impasto` and `Crema` is requested over HTTP
- **THEN** the HTML has a button with "Lista della spesa" and the emoji 🛒 (`aria-hidden="true"`) after the heading "Ingredienti" and before the first group subheading, and the sheet

#### Scenario: Recipe without groups
- **WHEN** a recipe whose ingredient lines have no group is requested over HTTP
- **THEN** the HTML does not contain "Lista della spesa" and has no sheet

#### Scenario: Only step groups
- **WHEN** a recipe has groups on its steps but not on its ingredient lines
- **THEN** the page shows no shopping list button

### Requirement: Shopping list rows
The sheet SHALL have the heading "Lista della spesa" and one row for each distinct ingredient of the recipe, in the order of the ingredient's first line. A row shows the ingredient's name as plain text (not a link), then its amounts. Groups and notes of the lines are not shown.

#### Scenario: One row per ingredient in order
- **WHEN** a recipe has the lines `farina` (group `Impasto`), `uova` (`Impasto`), `zucchero` (`Crema`) and `uova` (`Crema`)
- **THEN** the sheet has three rows, "Farina", "Uova" and "Zucchero", in this order, with no group name, no note and no link

### Requirement: Amounts of one unit are summed
Within a row, the quantities of the lines with the same unit SHALL be summed over all groups, before scaling to the servings; the sum is then scaled and rounded once, and written with its unit as on the recipe page (decimal comma, plural above 1). A line with a quantity and no unit counts as a unit of its own.

#### Scenario: Same unit summed
- **WHEN** a recipe has `uova` 2 (no unit) in the group `Impasto` and `uova` 1 (no unit) in the group `Crema`
- **THEN** the row reads "Uova 3"

#### Scenario: Plural of the sum
- **WHEN** a recipe has `sale` 1 `cucchiaio` in two groups
- **THEN** the row reads "Sale 2 cucchiai"

#### Scenario: Rounded once
- **WHEN** a recipe for 4 servings has `zucchero` 1 `g` in two groups and the servings are 1
- **THEN** the row reads "Zucchero 0,5 g", not "0,6 g"

### Requirement: Different units are joined
When the lines of an ingredient have different units, its row SHALL show one amount per unit, in the order of the first line of each unit, joined by " + ". Units are told apart by name, and "no unit" is one of them. Units are not converted.

#### Scenario: Two units
- **WHEN** a recipe has `zucchero` 50 `g` in the group `Impasto` and `zucchero` 1 `cucchiaio` in the group `Crema`
- **THEN** the row reads "Zucchero 50 g + 1 cucchiaio"

#### Scenario: Unit and no unit
- **WHEN** a recipe has `limone` 1 (no unit) and `limone` 2 `fetta`
- **THEN** the row reads "Limone 1 + 2 fette"

### Requirement: Ingredients without quantity
A line without quantity SHALL add no amount to its row. An ingredient with no quantity on any line is listed once, by name only. An ingredient with a quantity on some lines and none on others shows only the amounts of the lines that have one.

#### Scenario: Only without quantity
- **WHEN** a recipe has `sale` with no quantity in two groups
- **THEN** the sheet has one row, "Sale", with no amount

#### Scenario: Mixed
- **WHEN** a recipe has `sale` with no quantity in the group `Impasto` and `sale` 1 `pizzico` in the group `Crema`
- **THEN** the sheet has one row, "Sale 1 pizzico"

### Requirement: Shopping list follows the servings
The amounts SHALL be those at the servings of the servings control, and follow it live without a request to the server. The server SHALL render the sheet at the recipe's own servings.

#### Scenario: Server-rendered default
- **WHEN** a recipe for 4 servings with `farina` 200 `g` in two groups is requested over HTTP
- **THEN** the sheet in the HTML has the row "Farina 400 g"

#### Scenario: Rescaled (checked on the pure function)
- **WHEN** the rows of that recipe are computed for 2 servings, then for 6
- **THEN** the row reads "Farina 200 g", then "Farina 600 g"

### Requirement: Closing the sheet
The sheet SHALL be a popover (like the side menu) that opens from the button and has a close button "✕" with the accessible name "Chiudi la lista della spesa", which receives focus when the sheet opens. It closes with ✕, Esc or a click outside it, and opening it again shows the amounts at the servings then chosen.

#### Scenario: Markup
- **WHEN** a recipe with ingredient groups is requested over HTTP
- **THEN** the HTML has a `popover` element holding the heading "Lista della spesa" and a button with `aria-label="Chiudi la lista della spesa"` that closes it, and the shopping list button targets that element

#### Scenario: Closing and opening (manual)
- **WHEN** the sheet is opened in a browser, closed with ✕, opened again and closed with Esc, opened again and closed with a click outside it, and opened once more after changing the servings
- **THEN** it closes each time and the last time shows the amounts at the new servings; manual step in `docs/manual-steps.md`

### Requirement: Sheet look
The sheet SHALL look like a sheet torn from a notebook, drawn with CSS and no image file: ruled lines (not squares) under the text, with each row on its own rule, punched holes in a column on the left through which the page behind shows, and an irregular torn right edge. It SHALL use the custom properties of `src/app.css` and no colour literal, scroll inside the viewport when the list is long, and have no animation or transition (ADR 0003).

#### Scenario: Rules in the component
- **WHEN** the style of the sheet is read
- **THEN** it draws the lines with a gradient, the holes with a mask, and the torn edge with `clip-path`, uses `var(--…)` colours, sets a maximum height with scrolling, and has no `url(`, no colour literal, no `transition` and no `animation`

#### Scenario: Look (manual)
- **WHEN** the sheet is opened at 360 and at 1280 pixels wide, with a short and with a long list
- **THEN** it shows ruled lines with the text sitting on them, a column of round holes at the left edge through which the page behind shows, a ragged right edge, and a long list scrolls inside the sheet; manual step in `docs/manual-steps.md`

### Requirement: Shopping list code
The rows SHALL be computed by one pure function in `src/lib/shopping-list.ts` that takes the ingredient lines, the chosen servings and the recipe's servings. The formatting of a quantity with its unit SHALL be one function, `formatAmount` in `src/lib/recipe-view.ts`, used by both the ingredient lines and the sheet. The texts "Lista della spesa" and "Chiudi la lista della spesa" SHALL be defined once in `src/lib/labels.ts`.

#### Scenario: One definition
- **WHEN** `src/lib/labels.ts`, `src/lib/recipe-view.ts` and the page are read
- **THEN** the two texts are defined in `labels.ts` and written nowhere else in `src/` outside the tests, and the page has no second copy of the quantity formatting

