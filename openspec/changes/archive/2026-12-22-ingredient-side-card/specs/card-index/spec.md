## MODIFIED Requirements

### Requirement: Card closing by click outside or Escape
While a card is open, a click outside the card SHALL close it: when the card was opened from a tab, as Back does (the history entry of the card is removed, so Forward reopens it and Back from the box does not); when the page was opened at `/schedario#<id>`, the address becomes `/schedario` with no new history entry. The Escape key SHALL close it as a click outside does. While an ingredient card is open (capability `ingredient-card`), the first click or Escape closes only that one.

#### Scenario: Click outside and Escape (manual)
- **WHEN** a card is opened from a tab and the area outside the card is clicked, then another card is opened and Escape is pressed, then Back is pressed
- **THEN** each card closes, the address is `/schedario`, and the last Back leaves the card index (it reopens no card); a click inside the card does not close it; manual step in `docs/manual-steps.md`

#### Scenario: Ingredient card first (manual)
- **WHEN** a recipe card and an ingredient card are open and Escape is pressed twice; then both are opened again and the dimmed area is clicked twice
- **THEN** each first action closes only the ingredient card and each second one the recipe card, ending at `/schedario`; manual step in `docs/manual-steps.md`
