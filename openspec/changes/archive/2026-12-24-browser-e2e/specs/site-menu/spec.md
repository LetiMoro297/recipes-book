# Spec Delta

## MODIFIED Requirements

### Requirement: Menu opening and closing
The drawer SHALL open when the menu button is activated (click, Enter or Space) and SHALL close when the close button or the menu button is activated, when Escape is pressed, when the area outside the drawer is clicked, and when an entry is chosen (the chosen page is then shown with the drawer closed). While the drawer is open, the rest of the page is lightly dimmed behind it. The menu button SHALL expose whether the drawer is open (`aria-expanded` in the accessibility tree).

#### Scenario: Open and close with the mouse (manual)
- **WHEN** on a page at 1280 pixels wide ☰ is clicked, then ✕; then ☰ and the dimmed page outside the drawer; then ☰ and "Ingredienti"
- **THEN** each ☰ click opens the drawer from the left with the page dimmed behind it; ✕ and the click outside close it; "Ingredienti" opens `/ingredienti` with the drawer closed; opening, closing and choosing "Ingredienti" are checked by the browser tests (`tests/e2e/browser/`); the side the drawer comes from and the dimming are a manual step in `docs/manual-steps.md`

### Requirement: Menu focus
Opening the drawer SHALL move the focus into it, on the close button; Tab and Shift+Tab move through its close button and its entries; when the focus leaves the drawer, the drawer closes; closing it with the close button, Escape or a click outside SHALL return the focus to the menu button.

#### Scenario: Keyboard and focus (manual)
- **WHEN** ☰ is reached with Tab and activated with Enter, Tab is pressed until the focus leaves the drawer, then ☰ is activated with Space and Escape is pressed
- **THEN** after Enter the drawer is open and the focus is on ✕, and Tab reaches "Ricette" then "Ingredienti"; when the focus leaves the drawer it closes; after Escape the drawer is closed and the focus is on ☰; the accessibility pane of DevTools shows ☰ as expanded only while the drawer is open; the focus after Enter and after Escape is checked by the browser tests (`tests/e2e/browser/`); Tab, Space and `aria-expanded` are a manual step in `docs/manual-steps.md`
