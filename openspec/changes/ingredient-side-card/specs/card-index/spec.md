## MODIFIED Requirements

### Requirement: Card closing by click outside or Escape
While a card is open, a click outside it SHALL close it: when opened from a tab, as Back does (the card's history entry is removed); when the page was opened at `/schedario#<id>`, the address becomes `/schedario` with no new history entry. Escape does the same. While an ingredient card is open (capability `ingredient-card`), the first click or Escape closes only that one.

#### Scenario: Click outside and Escape (manual)
- **WHEN** a card is opened from a tab and the area outside the card is clicked, then another card is opened and Escape is pressed, then Back is pressed
- **THEN** each card closes, the address is `/schedario`, and the last Back leaves the card index (it reopens no card); a click inside the card does not close it; manual step in `docs/manual-steps.md`

#### Scenario: Ingredient card first (manual)
- **WHEN** a recipe card and an ingredient card are open and Escape is pressed twice; then both are opened again and the dimmed area is clicked twice
- **THEN** each first action closes only the ingredient card and each second one the recipe card, ending at `/schedario`; manual step in `docs/manual-steps.md`
