## REMOVED Requirements

### Requirement: Back button on every page but the home
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Back button look
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Back button behaviour
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Closes the open card
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: Back button on pages
Every page except the home SHALL show a back button: a link to `/` with the accessible name "Indietro" (`aria-label`) that shows a line-drawn arrow, an inline SVG with `aria-hidden="true"` (no text arrow "←", no image file). Its HTML is `<a href="/" aria-label="Indietro">` containing only that one `<svg>` (apart from the attributes added by the framework for styling), placed after the page content, outside the header and outside `<main>`.

#### Scenario: Present on every page but the home
- **WHEN** `GET /schedario`, `GET /ingredienti`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` are requested over HTTP for an existing ingredient and recipe
- **THEN** each HTML contains `<a href="/" aria-label="Indietro">` exactly once, followed directly by one `<svg` with `aria-hidden="true"`, `fill="none"` and `stroke="currentColor"` and by no "←", after the end of the `<main>` element and not inside the `<header>`

### Requirement: Back button not on the home
The not-found and error pages SHALL show the back button too. The home (`/`) SHALL NOT show it.

#### Scenario: Absent on the home
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML does not contain `aria-label="Indietro"`

### Requirement: Back button defined once
The text "Indietro" SHALL be defined once, in `src/lib/labels.ts` (`backLabel`), and the button SHALL be rendered by one shared component, `src/lib/BackButton.svelte`, used by the shared layout (`src/routes/+layout.svelte`) under the same condition as the site-name link of the header (capability `site-layout`), not by each page.

#### Scenario: One definition
- **WHEN** `src/lib/labels.ts`, the shared layout and the pages are read
- **THEN** "Indietro" is defined in `src/lib/labels.ts` and written nowhere else in `src/` outside the tests, the layout renders `BackButton.svelte`, and no page under `src/routes/` other than the layout and the card index (see "Back button closes the open card") renders it

### Requirement: Back button appearance
The button SHALL be a rounded rectangle holding a line-drawn arrow, in the site's paper and ink colours: the custom properties `--color-paper` (background) and `--color-ink` (arrow and border) of `src/app.css`, no image file (ADR 0003). When it has keyboard focus it SHALL show a visible outline in `--color-accent`.

#### Scenario: Rule in the component
- **WHEN** the style of `src/lib/BackButton.svelte` is read
- **THEN** it has `position: fixed` with `right` and `bottom` set, a border radius, a width and height of at least 3.5rem, an `svg` width and height of at least 2rem, `var(--color-paper)` as background and `var(--color-ink)` as colour, a `:focus-visible` outline using `var(--color-accent)`, and no colour literal

### Requirement: Back button arrow
The arrow SHALL be an inline SVG drawn with a uniform stroke (`stroke="currentColor"`, no fill, round caps and joins): an open chevron pointing left at the top left (two strokes at about 90°), from its tip a straight shaft going right, which then curves smoothly downward at its right end and ends pointing down (a "return" arrow); the whole drawing is about as tall as wide. It SHALL be clearly larger than a text arrow: drawn at least 2 rem wide and tall inside the button.

#### Scenario: Look (manual)
- **WHEN** a long page (a recipe with many steps) is opened at 360 and at 1280 pixels wide and scrolled
- **THEN** a rounded rectangle with a large line-drawn return arrow (chevron pointing left at the top left, shaft curving down at the right) in cream and brown stays at the bottom right of the viewport, above the content, and it hides no control of the page at 360 px; manual step in `README.md`

### Requirement: Back button position and size
The button SHALL be fixed at the bottom right of the viewport, at about 1 rem from the right and bottom edges, so it stays in place while the page scrolls, and above the page content. It SHALL be at least 3.5 rem wide and tall.

#### Scenario: Position and size in the component
- **WHEN** the style of `src/lib/BackButton.svelte` is read
- **THEN** it has `position: fixed` with `right` and `bottom` of about 1rem, a stacking order above the page content, and a width and height of at least 3.5rem

### Requirement: Back button activation
Activating the button (click, Enter) with JavaScript SHALL behave like the browser's Back button when the site has a previous page in the tab, and SHALL go to the home (`/`) when it has none (for example a page opened directly from a link or a bookmark). Without JavaScript the button is the plain link to `/`.

#### Scenario: Back through the site (manual)
- **WHEN** the home is opened, the box is opened (landing on `/schedario`), a tab and then "Vai alla ricetta" are clicked, and the back button is pressed three times
- **THEN** each press goes to the previous page (the card is closed first: `/schedario#<id>` → `/schedario`, then the home), exactly as the browser's Back does; manual step in `README.md`

#### Scenario: Opened directly (manual)
- **WHEN** `/ricette/<id>` is opened in a new tab (no previous page) and the back button is pressed
- **THEN** the home is shown; pressing Back in the browser then leaves the site as usual; manual step in `README.md`

#### Scenario: Without JavaScript (manual)
- **WHEN** JavaScript is disabled in DevTools, a page other than the home is reloaded and the button is clicked
- **THEN** the home is shown; manual step in `README.md`

### Requirement: Back button previous page
"The site has a previous page" SHALL be `navigation.canGoBack` of the Navigation API, which counts only same-origin entries of the tab; a browser without the Navigation API counts as having none. The decision SHALL be written in one function, `goBack()` in `src/lib/back.ts`: it calls `history.back()` when there is a previous page and `goto('/')` (SvelteKit navigation) otherwise.

#### Scenario: Previous page (checked on the function)
- **WHEN** `goBack()` is called with `navigation.canGoBack` true
- **THEN** `history.back()` is called once and `goto` is not called

#### Scenario: No previous page (checked on the function)
- **WHEN** `goBack()` is called with `navigation.canGoBack` false, and again with no `navigation` object at all
- **THEN** each time `goto` is called once with `/` and `history.back()` is not called

### Requirement: Back button modified clicks
A click with a modifier key (Ctrl, Cmd, Shift, Alt) or with a button other than the primary SHALL be left to the browser (it follows the link to `/`, for example in a new tab); the decision SHALL be a pure function `plainClick` in `src/lib/back.ts`.

#### Scenario: Which clicks are taken over (checked on the pure function)
- **WHEN** `plainClick` is computed for: a primary click (`button` 0) with no modifier; the same with Ctrl, with Cmd (meta), with Shift and with Alt; a middle-button click (`button` 1)
- **THEN** the results are, in order: true; false, false, false, false; false

### Requirement: Back button closes the open card
On `/schedario` with an index card open, the back button SHALL close the card first, exactly as the Escape key and a click outside the card do (capability `card-index`, "Card closing by click outside or Escape"), without leaving the page: a card opened from a tab is closed as Back does (`/schedario#<id>` → `/schedario`); a card of an address opened directly closes with no new history entry. Once the card is closed, the button works as on any other page.

#### Scenario: Opened from a tab (manual)
- **WHEN** on `/schedario` a tab is clicked and then the back button is pressed
- **THEN** the card closes with its animation and the address is `/schedario`; the box is still shown; pressing the button again goes to the previous page (the home when the box was opened from it); manual step in `README.md`

#### Scenario: Opened from the address (manual)
- **WHEN** `/schedario#<id>` of an existing recipe is opened in a new tab and the back button is pressed
- **THEN** the card closes, the address is `/schedario` and the box is shown; pressing the button again goes to the home (no previous page); manual step in `README.md`

### Requirement: Back button inside the card dialog
The card is a modal dialog, which makes the rest of the page unreachable, so the card index SHALL render a second `BackButton.svelte` inside the dialog, above the dimming, at the same place as the layout's button, that runs the page's own function that closes the card. The button of the layout stays in the page; only the one inside the dialog is reachable while the card is open.

#### Scenario: Button inside the dialog (checked on the component)
- **WHEN** the card index page is read
- **THEN** it renders `BackButton.svelte` inside its `<dialog>` with the function that closes the card (`close`) as its `onback` input, and `BackButton.svelte` calls `onback` instead of `goBack` when it is given

#### Scenario: Above the dimming (manual)
- **WHEN** a card is open on `/schedario` at 360 and at 1280 pixels wide
- **THEN** the button is shown at the bottom right above the dimming, in full colour, and it can be reached with Tab; manual step in `README.md`
