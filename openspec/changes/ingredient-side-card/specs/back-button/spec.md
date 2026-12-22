## MODIFIED Requirements

### Requirement: Back button faded with an open card
While an index card is open on `/schedario`, or an ingredient card is open on a recipe page (capability `ingredient-card`), the button SHALL be faded and do nothing: it is not a link, it is marked `aria-disabled="true"` and clicking it closes no card and does not leave the page. Once those cards are closed it works as before. A recipe page is not dimmed.

#### Scenario: Pressed with a card open (manual)
- **WHEN** a card is opened from a tab, or from `/schedario#<id>` in a new tab, and the faded button is clicked
- **THEN** nothing happens: the card and the address stay; after Esc the button is in full colour and goes to the home; manual step in `docs/manual-steps.md`

#### Scenario: Ingredient card on a recipe page (manual)
- **WHEN** an ingredient card is open on a recipe page and the faded button is clicked, then Escape is pressed and the button is clicked again
- **THEN** the first click changes nothing and the ingredient card stays; after Escape the button is in full colour and goes to `/schedario`; manual step in `docs/manual-steps.md`
