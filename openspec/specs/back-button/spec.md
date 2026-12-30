# back-button Specification

## Purpose
Defines the back button fixed at the bottom right of every page but the home: its look, how it goes up one level, and how it is faded while a card is open in the card index.
## Requirements
### Requirement: Back button on pages
Every page except the home SHALL show a back button: a link to its parent page (see "Back button parent page") with the accessible name "Indietro" (`aria-label`) that shows a line-drawn arrow, an inline SVG with `aria-hidden="true"` (no text arrow "←", no image file). Its HTML is `<a href="<parent>" aria-label="Indietro">` containing only that one `<svg>` (apart from the attributes added by the framework for styling), placed after the page content, outside the header and outside `<main>`.

#### Scenario: Present on every page but the home
- **WHEN** `GET /schedario`, `GET /ingredienti`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio`, `GET /aggiungi`, `GET /aggiungi/ingrediente/name`, `GET /no-such-page` and `GET /ricette/nope` are requested over HTTP for an existing ingredient and recipe
- **THEN** each HTML has exactly one link named "Indietro", followed directly by one `<svg` with `aria-hidden="true"`, `fill="none"` and `stroke="currentColor"` and by no "←", after the end of the `<main>` element and not inside the `<header>`
- **THEN** its `href` is, in order: `/`, `/`, `/ingredienti`, `/schedario`, `/`, `/aggiungi`, `/`, `/`

### Requirement: Back button not on the home
The not-found and error pages SHALL show the back button too. The home (`/`) SHALL NOT show it.

#### Scenario: Absent on the home
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML does not contain `aria-label="Indietro"`

### Requirement: Back button defined once
The text "Indietro" SHALL be defined once, in `src/lib/labels.ts` (`backLabel`), and the button SHALL be rendered by one shared component, `src/lib/BackButton.svelte`, used by the shared layout (`src/routes/+layout.svelte`) under the same condition as the site-name link of the header (capability `site-layout`), not by each page.

#### Scenario: One definition
- **WHEN** `src/lib/labels.ts`, the shared layout and the pages are read
- **THEN** "Indietro" is defined in `src/lib/labels.ts` and written nowhere else in `src/` outside the tests, the layout renders `BackButton.svelte`, and no page under `src/routes/` other than the layout and the card index (see "Back button inside the card dialog") renders it

### Requirement: Back button appearance
The button SHALL be a rounded rectangle holding a line-drawn arrow, in the site's paper and ink colours: the custom properties `--color-paper` (background) and `--color-ink` (arrow and border) of `src/app.css`, no image file (ADR 0003). When it has keyboard focus it SHALL show a visible outline in `--color-accent`.

#### Scenario: Rule in the component
- **WHEN** the style of `src/lib/BackButton.svelte` is read
- **THEN** it has `position: fixed` with `right` and `bottom` set, a border radius, a width and height of at least 3.5rem, an `svg` width and height of at least 2rem, `var(--color-paper)` as background and `var(--color-ink)` as colour, a `:focus-visible` outline using `var(--color-accent)`, and no colour literal

### Requirement: Back button arrow
The arrow SHALL be an inline SVG drawn with a uniform stroke (`stroke="currentColor"`, no fill, round caps and joins): an open chevron pointing left at the top left (two strokes at about 90°), from its tip a straight shaft going right, which then curves smoothly downward at its right end and ends pointing down (a "return" arrow); the whole drawing is about as tall as wide. It SHALL be clearly larger than a text arrow: drawn at least 2 rem wide and tall inside the button.

#### Scenario: Look (manual)
- **WHEN** a long page (a recipe with many steps) is opened at 360 and at 1280 pixels wide and scrolled
- **THEN** a rounded rectangle with a large line-drawn return arrow (chevron pointing left at the top left, shaft curving down at the right) in cream and brown stays at the bottom right of the viewport, above the content, and it hides no control of the page at 360 px; manual step in `docs/manual-steps.md`

### Requirement: Back button position and size
The button SHALL be fixed at the bottom right of the viewport, at about 1 rem from the right and bottom edges, so it stays in place while the page scrolls, and above the page content. It SHALL be at least 3.5 rem wide and tall.

#### Scenario: Position and size in the component
- **WHEN** the style of `src/lib/BackButton.svelte` is read
- **THEN** it has `position: fixed` with `right` and `bottom` of about 1rem, a stacking order above the page content, and a width and height of at least 3.5rem

### Requirement: Back button inside the card dialog
The card is a modal dialog, which makes the rest of the page unreachable, so the card index SHALL render a second `BackButton.svelte` inside the dialog, above the dimming, at the same place as the layout's button, in its faded form. The button of the layout stays in the page.

#### Scenario: Button inside the dialog (checked on the component)
- **WHEN** the card index page is read and `BackButton.svelte` is rendered without a target
- **THEN** the page renders it with no target inside its `<dialog>`, and the render has the arrow, the name "Indietro", `aria-disabled="true"` and no `href`

#### Scenario: Above the dimming (manual)
- **WHEN** a card is open on `/schedario` at 360 and at 1280 pixels wide
- **THEN** the faded button is shown at the bottom right above the dimming, visibly fainter than on the box, and Tab does not reach it; manual step in `docs/manual-steps.md`

### Requirement: Back button is a link
The button SHALL be a plain link: activating it (click, Enter) follows it as any link does, adding one history entry, so the browser's Back returns to the page left. It works the same without JavaScript, and modified clicks do what the browser does with a link.

#### Scenario: Browser Back after the button (manual)
- **WHEN** a recipe page is opened in a new tab, the button is pressed and then the browser's Back
- **THEN** `/schedario` is shown after the button and the recipe page after Back; manual step in `docs/manual-steps.md`

#### Scenario: Without JavaScript (manual)
- **WHEN** JavaScript is disabled in DevTools, an ingredient page is reloaded and the button is clicked
- **THEN** the ingredient list is shown; manual step in `docs/manual-steps.md`

### Requirement: Back button parent page
The button SHALL go up one level, decided by the address alone and never by the history: from a recipe page to `/schedario`, from an ingredient page to `/ingredienti`, from any screen of the add wizard to `/aggiungi`, from any screen of an edit to the page of the recipe or ingredient edited, from the page of a list entry to `/gestione`, from `/schedario`, `/ingredienti`, `/aggiungi`, `/gestione` and any error page to `/`.

#### Scenario: Parent of each address (checked on the pure function)
- **WHEN** the parent is computed for `/ricette/pasta-aglio-olio`, `/ingredienti/aglio`, `/aggiungi/ricetta/title`, `/aggiungi/ricetta/ingredients/1/quantity`, `/aggiungi/ingrediente/riepilogo`, `/schedario`, `/ingredienti` and `/aggiungi`
- **THEN** the results are, in order: `/schedario`, `/ingredienti`, `/aggiungi`, `/aggiungi`, `/aggiungi`, `/`, `/`, `/`

#### Scenario: Parent of an edit (checked on the pure function)
- **WHEN** the parent is computed for `/modifica/ricetta/torta/riepilogo`, `/modifica/ricetta/torta/ingredients/1/quantity` and `/modifica/ingrediente/aglio/name`
- **THEN** the results are `/ricette/torta`, `/ricette/torta` and `/ingredienti/aglio`

#### Scenario: Parent of the management pages (checked on the pure function)
- **WHEN** the parent is computed for `/gestione/unita/cucchiaio` and `/gestione`
- **THEN** the results are `/gestione` and `/`

#### Scenario: Not through history (manual)
- **WHEN** an ingredient page is opened, then one of its recipes, and the button is pressed twice
- **THEN** `/schedario` is shown with no card open, then the home; manual step in `docs/manual-steps.md`

#### Scenario: Draft kept (manual)
- **WHEN** three screens of a recipe are answered, the button is pressed on the fourth and "Riprendi la ricetta iniziata" is chosen
- **THEN** `/aggiungi` is shown after the press, and resuming shows the fourth screen with the three answers kept; manual step in `docs/manual-steps.md`

### Requirement: Back button faded with an open card
While an index card is open on `/schedario`, the button SHALL be faded and do nothing: it is not a link, it is marked `aria-disabled="true"` and clicking it neither closes the card nor leaves the page. Once the card is closed it works as on the box. The same holds while an ingredient card is open on a recipe page (capability `ingredient-card`), which is not dimmed.

#### Scenario: Pressed with a card open (manual)
- **WHEN** a card is opened from a tab, or from `/schedario#<id>` in a new tab, and the faded button is clicked
- **THEN** nothing happens: the card and the address stay; after Esc the button is in full colour and goes to the home; manual step in `docs/manual-steps.md`

#### Scenario: Ingredient card on a recipe page (manual)
- **WHEN** an ingredient card is open on a recipe page and the faded button is clicked, then Escape is pressed and the button is clicked again
- **THEN** the first click changes nothing and the ingredient card stays; after Escape the button is in full colour and goes to `/schedario`; manual step in `docs/manual-steps.md`

### Requirement: Back button covers no control
On every page with the back button, scrolled to its end, no content of the page SHALL be under the button: the content ends above it, at 360 px too. So every control can be clicked or tapped.

#### Scenario: Room under the content
- **WHEN** the global stylesheet and the style of the back button are read
- **THEN** the bottom padding of the page content is at least the button's distance from the bottom plus its height (4.5rem)

#### Scenario: Wizard on a narrow phone
- **WHEN** at 360 px wide the screens of the add wizard are answered by clicking "Avanti" or "Salta", and the summary's "Salva la ricetta" is clicked
- **THEN** every click reaches its button and the recipe is saved; checked by the browser tests (`tests/e2e/browser/`)

