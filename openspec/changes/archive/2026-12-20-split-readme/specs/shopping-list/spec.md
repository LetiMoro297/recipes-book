## MODIFIED Requirements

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
