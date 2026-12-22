## MODIFIED Requirements

### Requirement: Card closing by Back
While a card is open, the browser's Back button SHALL close it (the address returns to `/schedario`). The back button (capability `back-button`) does not close it: it is faded.

#### Scenario: Back buttons close the card
- **WHEN** a card is open and the browser's Back button is pressed, and again, with a card open, the faded back button inside the dialog is clicked
- **THEN** the browser's Back closes the card and the address returns to `/schedario`; the dialog's button closes nothing; manual step in `docs/manual-steps.md`

### Requirement: Card at rest on arrival
The card SHALL NOT move when the page is arrived at with a card open (`/schedario#<id>` opened directly or reloaded, Back or Forward from another page): it is shown at rest at once, like the box. Closing it afterwards slides it back into its tab.

#### Scenario: When the card moves (checked on the pure function)
- **WHEN** the duration of the movement is computed for a card opened after the page is shown, a card open on arrival, and each of them with reduced motion
- **THEN** it is 450 milliseconds for the first, 0 for the second, and 0 for both with reduced motion

#### Scenario: Arrival with a card open (manual)
- **WHEN** `/schedario#<id>` of a recipe filed under `Z` is opened in a new tab and then the area outside the card is clicked
- **THEN** the card is shown at rest at once, with no movement; after the click it slides back towards its tab (leaving the viewport when the tab is below it); manual step in `docs/manual-steps.md`
