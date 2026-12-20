## MODIFIED Requirements

### Requirement: Back button arrow
The arrow SHALL be an inline SVG drawn with a uniform stroke (`stroke="currentColor"`, no fill, round caps and joins): an open chevron pointing left at the top left (two strokes at about 90°), from its tip a straight shaft going right, which then curves smoothly downward at its right end and ends pointing down (a "return" arrow); the whole drawing is about as tall as wide. It SHALL be clearly larger than a text arrow: drawn at least 2 rem wide and tall inside the button.

#### Scenario: Look (manual)
- **WHEN** a long page (a recipe with many steps) is opened at 360 and at 1280 pixels wide and scrolled
- **THEN** a rounded rectangle with a large line-drawn return arrow (chevron pointing left at the top left, shaft curving down at the right) in cream and brown stays at the bottom right of the viewport, above the content, and it hides no control of the page at 360 px; manual step in `docs/manual-steps.md`

### Requirement: Back button activation
Activating the button (click, Enter) with JavaScript SHALL behave like the browser's Back button when the site has a previous page in the tab, and SHALL go to the home (`/`) when it has none (for example a page opened directly from a link or a bookmark). Without JavaScript the button is the plain link to `/`.

#### Scenario: Back through the site (manual)
- **WHEN** the home is opened, the box is opened (landing on `/schedario`), a tab and then "Vai alla ricetta" are clicked, and the back button is pressed three times
- **THEN** each press goes to the previous page (the card is closed first: `/schedario#<id>` → `/schedario`, then the home), exactly as the browser's Back does; manual step in `docs/manual-steps.md`

#### Scenario: Opened directly (manual)
- **WHEN** `/ricette/<id>` is opened in a new tab (no previous page) and the back button is pressed
- **THEN** the home is shown; pressing Back in the browser then leaves the site as usual; manual step in `docs/manual-steps.md`

#### Scenario: Without JavaScript (manual)
- **WHEN** JavaScript is disabled in DevTools, a page other than the home is reloaded and the button is clicked
- **THEN** the home is shown; manual step in `docs/manual-steps.md`

### Requirement: Back button closes the open card
On `/schedario` with an index card open, the back button SHALL close the card first, exactly as the Escape key and a click outside the card do (capability `card-index`, "Card closing by click outside or Escape"), without leaving the page: a card opened from a tab is closed as Back does (`/schedario#<id>` → `/schedario`); a card of an address opened directly closes with no new history entry. Once the card is closed, the button works as on any other page.

#### Scenario: Opened from a tab (manual)
- **WHEN** on `/schedario` a tab is clicked and then the back button is pressed
- **THEN** the card closes with its animation and the address is `/schedario`; the box is still shown; pressing the button again goes to the previous page (the home when the box was opened from it); manual step in `docs/manual-steps.md`

#### Scenario: Opened from the address (manual)
- **WHEN** `/schedario#<id>` of an existing recipe is opened in a new tab and the back button is pressed
- **THEN** the card closes, the address is `/schedario` and the box is shown; pressing the button again goes to the home (no previous page); manual step in `docs/manual-steps.md`

### Requirement: Back button inside the card dialog
The card is a modal dialog, which makes the rest of the page unreachable, so the card index SHALL render a second `BackButton.svelte` inside the dialog, above the dimming, at the same place as the layout's button, that runs the page's own function that closes the card. The button of the layout stays in the page; only the one inside the dialog is reachable while the card is open.

#### Scenario: Button inside the dialog (checked on the component)
- **WHEN** the card index page is read
- **THEN** it renders `BackButton.svelte` inside its `<dialog>` with the function that closes the card (`close`) as its `onback` input, and `BackButton.svelte` calls `onback` instead of `goBack` when it is given

#### Scenario: Above the dimming (manual)
- **WHEN** a card is open on `/schedario` at 360 and at 1280 pixels wide
- **THEN** the button is shown at the bottom right above the dimming, in full colour, and it can be reached with Tab; manual step in `docs/manual-steps.md`
