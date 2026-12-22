## ADDED Requirements

### Requirement: Back button is a link
The button SHALL be a plain link: activating it (click, Enter) follows it as any link does, adding one history entry, so the browser's Back returns to the page left. It works the same without JavaScript, and modified clicks do what the browser does with a link.

#### Scenario: Browser Back after the button (manual)
- **WHEN** a recipe page is opened in a new tab, the button is pressed and then the browser's Back
- **THEN** `/schedario` is shown after the button and the recipe page after Back; manual step in `docs/manual-steps.md`

#### Scenario: Without JavaScript (manual)
- **WHEN** JavaScript is disabled in DevTools, an ingredient page is reloaded and the button is clicked
- **THEN** the ingredient list is shown; manual step in `docs/manual-steps.md`

### Requirement: Back button parent page
The button SHALL go up one level, decided by the address alone and never by the history: from a recipe page to `/schedario`, from an ingredient page to `/ingredienti`, from any screen of the add wizard to `/aggiungi`, from `/schedario`, `/ingredienti`, `/aggiungi` and any error page to `/`.

#### Scenario: Parent of each address (checked on the pure function)
- **WHEN** the parent is computed for `/ricette/pasta-aglio-olio`, `/ingredienti/aglio`, `/aggiungi/ricetta/title`, `/aggiungi/ricetta/ingredients/1/quantity`, `/aggiungi/ingrediente/riepilogo`, `/schedario`, `/ingredienti` and `/aggiungi`
- **THEN** the results are, in order: `/schedario`, `/ingredienti`, `/aggiungi`, `/aggiungi`, `/aggiungi`, `/`, `/`, `/`

#### Scenario: Not through history (manual)
- **WHEN** an ingredient page is opened, then one of its recipes, and the button is pressed twice
- **THEN** `/schedario` is shown with no card open, then the home; manual step in `docs/manual-steps.md`

#### Scenario: Draft kept (manual)
- **WHEN** three screens of a recipe are answered, the button is pressed on the fourth and "Riprendi la ricetta iniziata" is chosen
- **THEN** `/aggiungi` is shown after the press, and resuming shows the fourth screen with the three answers kept; manual step in `docs/manual-steps.md`

### Requirement: Back button faded with an open card
While an index card is open on `/schedario`, the button SHALL be faded and do nothing: it is not a link, it is marked `aria-disabled="true"` and clicking it neither closes the card nor leaves the page. Once the card is closed it works as on the box.

#### Scenario: Pressed with a card open (manual)
- **WHEN** a card is opened from a tab, or from `/schedario#<id>` in a new tab, and the faded button is clicked
- **THEN** nothing happens: the card and the address stay; after Esc the button is in full colour and goes to the home; manual step in `docs/manual-steps.md`

## MODIFIED Requirements

### Requirement: Back button defined once
The text "Indietro" SHALL be defined once, in `src/lib/labels.ts` (`backLabel`), and the button SHALL be rendered by one shared component, `src/lib/BackButton.svelte`, used by the shared layout (`src/routes/+layout.svelte`) under the same condition as the site-name link of the header (capability `site-layout`), not by each page.

#### Scenario: One definition
- **WHEN** `src/lib/labels.ts`, the shared layout and the pages are read
- **THEN** "Indietro" is defined in `src/lib/labels.ts` and written nowhere else in `src/` outside the tests, the layout renders `BackButton.svelte`, and no page under `src/routes/` other than the layout and the card index (see "Back button inside the card dialog") renders it

### Requirement: Back button on pages
Every page except the home SHALL show a back button: a link to its parent page (see "Back button parent page") with the accessible name "Indietro" (`aria-label`) that shows a line-drawn arrow, an inline SVG with `aria-hidden="true"` (no text arrow "←", no image file). Its HTML is `<a href="<parent>" aria-label="Indietro">` containing only that one `<svg>` (apart from the attributes added by the framework for styling), placed after the page content, outside the header and outside `<main>`.

#### Scenario: Present on every page but the home
- **WHEN** `GET /schedario`, `GET /ingredienti`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio`, `GET /aggiungi`, `GET /aggiungi/ingrediente/name`, `GET /no-such-page` and `GET /ricette/nope` are requested over HTTP for an existing ingredient and recipe
- **THEN** each HTML has exactly one link named "Indietro", followed directly by one `<svg` with `aria-hidden="true"`, `fill="none"` and `stroke="currentColor"` and by no "←", after the end of the `<main>` element and not inside the `<header>`
- **THEN** its `href` is, in order: `/`, `/`, `/ingredienti`, `/schedario`, `/`, `/aggiungi`, `/`, `/`

### Requirement: Back button inside the card dialog
The card is a modal dialog, which makes the rest of the page unreachable, so the card index SHALL render a second `BackButton.svelte` inside the dialog, above the dimming, at the same place as the layout's button, in its faded form. The button of the layout stays in the page.

#### Scenario: Button inside the dialog (checked on the component)
- **WHEN** the card index page is read and `BackButton.svelte` is rendered without a target
- **THEN** the page renders it with no target inside its `<dialog>`, and the render has the arrow, the name "Indietro", `aria-disabled="true"` and no `href`

#### Scenario: Above the dimming (manual)
- **WHEN** a card is open on `/schedario` at 360 and at 1280 pixels wide
- **THEN** the faded button is shown at the bottom right above the dimming, visibly fainter than on the box, and Tab does not reach it; manual step in `docs/manual-steps.md`

## REMOVED Requirements

### Requirement: Back button activation
**Reason**: The button no longer behaves like the browser's Back.
**Migration**: See "Back button is a link" and "Back button parent page".

### Requirement: Back button previous page
**Reason**: The button no longer looks at the history.
**Migration**: See "Back button parent page"; `goBack()` is deleted.

### Requirement: Back button modified clicks
**Reason**: A plain link needs no click handling.
**Migration**: None: the browser handles every click.

### Requirement: Back button closes the open card
**Reason**: With a card open the button does nothing.
**Migration**: Close the card by click outside, Esc or the browser's Back.
