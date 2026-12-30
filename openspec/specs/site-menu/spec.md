# site-menu Specification

## Purpose
Defines the site menu: the ☰ button in the header of every page shown to a signed-in user and the side drawer it opens, with its entries, how it opens and closes, its keyboard and focus behaviour, its motion and how it works without JavaScript.
## Requirements
### Requirement: Current page in the menu
The entry whose link goes to the page being shown SHALL carry `aria-current="page"` and SHALL look different from the other entries (for example bold with an accent mark), in the palette of `src/app.css`. An entry is the current one when the path of the page (without query and hash) is exactly its path. On any other page, `/aggiungi`, the screens below it and the pages below `/gestione` included, no entry is current.

#### Scenario: Current entry
- **WHEN** `GET /schedario`, `GET /ingredienti`, `GET /aggiungi`, `GET /`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /aggiungi/ricetta/title` are requested over HTTP
- **THEN** on `/schedario` only "Ricette" has `aria-current="page"`; on `/ingredienti` only "Ingredienti" has it; on the other five no entry has `aria-current`

#### Scenario: Current entry from the path (checked on the pure function)
- **WHEN** the current entry is computed for the paths `/schedario`, `/ingredienti`, `/aggiungi`, `/`, `/ingredienti/aglio`, `/ricette/pasta-aglio-olio`, `/schedario/x` and `/aggiungi/ricetta`
- **THEN** the results are "Ricette", "Ingredienti", none, none, none, none, none and none; for `/gestione` it is "Gestione elenchi", for `/gestione/portate/primo` none

#### Scenario: Current entry looks different (manual)
- **WHEN** the menu is opened on `/schedario`, then on `/ingredienti`
- **THEN** the entry of the current page is clearly told apart from the other; manual step in `docs/manual-steps.md`

### Requirement: Menu motion
The drawer SHALL slide in from the left when it opens and out to the left when it closes, in about 200 milliseconds, and the dimming SHALL fade in and out with it. When the device asks for reduced motion (`prefers-reduced-motion: reduce`), the drawer and the dimming SHALL appear and disappear with no movement and no transition (ADR 0003).

#### Scenario: Still under reduced motion
- **WHEN** the stylesheet of the menu component is read
- **THEN** its transitions are declared only for `prefers-reduced-motion: no-preference`, or are removed under `prefers-reduced-motion: reduce`

#### Scenario: Slide and reduced motion (manual)
- **WHEN** the menu is opened and closed at 1280 pixels wide, then again with "prefers-reduced-motion: reduce" emulated in DevTools (Rendering)
- **THEN** first the drawer slides in and out from the left in about 200 ms; then it appears and disappears at once, with no movement; manual step in `docs/manual-steps.md`

### Requirement: Menu without JavaScript
The menu SHALL work without JavaScript: the menu button opens the drawer, the close button, Escape and a click outside close it, and every entry is a link that can be followed. The page SHALL rely on the HTML popover attributes for this, not on a script.

#### Scenario: Popover markup
- **WHEN** any page is requested over HTTP
- **THEN** the drawer `nav` has the `popover` attribute and an `id`, the menu button has `popovertarget` set to that `id`, and the close button has `popovertarget` set to that `id` and `popovertargetaction="hide"`

#### Scenario: JavaScript disabled (manual)
- **WHEN** JavaScript is disabled in DevTools, a page is reloaded, ☰ is clicked, then ✕, then ☰ and "Ricette"
- **THEN** the drawer opens and closes, and "Ricette" opens `/schedario`; manual step in `docs/manual-steps.md`

### Requirement: Menu appearance
The button and the drawer SHALL follow the paper cookbook look of ADR 0003: the custom properties of `src/app.css`, no image file. On a desktop the drawer is a narrow column at the left edge.

#### Scenario: Look (manual)
- **WHEN** the menu is opened at 1280 pixels wide
- **THEN** the button and the drawer read as part of the paper cookbook; at 1280 px the drawer is a narrow column at the left; manual step in `docs/manual-steps.md`

### Requirement: Menu button
Every page shown to a signed-in user, including the not-found and error pages, SHALL show in its header, at the top left, a button showing "☰" (hidden from assistive technology) whose accessible name is "Menu". The button SHALL open a side drawer that comes from the left edge of the viewport, as tall as the viewport, over the page; the drawer SHALL NOT be shown until the button is used. A page shown to a visitor without a session SHALL have no menu.

#### Scenario: On every page
- **WHEN** every page but the home is requested over HTTP: `GET /schedario`, `GET /ingredienti`, `GET /aggiungi`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` for an existing ingredient and recipe
- **THEN** each HTML has, inside the header and before the site name link, a `button` with `aria-label="Menu"` showing "☰" in an element with `aria-hidden="true"`, and a `nav` with `aria-label="Menu"` containing, in this order, a `button` with `aria-label="Chiudi il menu"` showing "✕" in an element with `aria-hidden="true"`, a link with `href="/schedario"` and the text "Ricette", and a link with `href="/ingredienti"` and the text "Ingredienti", and no link to `/aggiungi`

#### Scenario: Visitor
- **WHEN** `GET /accesso` is requested with no cookie
- **THEN** the header has the site name link, centred as on the other pages, and the HTML has no `nav` with `aria-label="Menu"` and no button with `aria-label="Menu"`

### Requirement: Menu drawer content
The drawer SHALL be a navigation landmark with the accessible name "Menu" and SHALL hold, from top to bottom:
- a close button showing "✕" (hidden from assistive technology) whose accessible name is "Chiudi il menu";
- the entry "Ricette", a link to `/schedario`;
- the entry "Ingredienti", a link to `/ingredienti`;
- for the owner, the links "Gestione elenchi" (`/gestione`) and "Gestione utenti" (`/utenti`);
- a button "Esci" that signs out (capability `site-access`).

It SHALL hold nothing else.

#### Scenario: On every page
- **WHEN** a signed-in user who is not the owner requests every page but the home: `GET /schedario`, `GET /ingredienti`, `GET /aggiungi`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` for an existing ingredient and recipe
- **THEN** the `nav` with `aria-label="Menu"` of each HTML contains exactly one close button, two links, `/schedario` "Ricette" then `/ingredienti` "Ingredienti", and then a form with `method="post"` and `action="/esci"` whose button is "Esci"

#### Scenario: Owner
- **WHEN** the owner requests `/utenti`
- **THEN** the `nav` has, after "Ingredienti", a third link, `/gestione` "Gestione elenchi", and a fourth, `/utenti` "Gestione utenti", the only one with `aria-current="page"`

#### Scenario: Look (manual)
- **WHEN** the owner opens the menu
- **THEN** "Esci" reads as part of the menu and is told apart from the page links; manual step in `docs/manual-steps.md`

### Requirement: Menu button at the screen edge
The menu button SHALL sit at the left edge of the screen, not of the content column: on a wide screen it is not inside the column of limited width the page content sits in, and the header bar spans the full width of the screen.

#### Scenario: Button at the screen edge (manual)
- **WHEN** a page with the site name (for example `/schedario`) and the home are opened at 360 and at 1280 pixels wide, then at 1920 pixels wide, and the menu is opened
- **THEN** at every width ☰ is at the left edge of the screen, not above the left edge of the content column; the header bar spans the full width; the site name is centred on the screen (and so on the content column) and does not overlap ☰; the drawer comes from the left edge of the screen, as before; manual step in `docs/manual-steps.md`

### Requirement: Menu and site name in the header
On every page except the home (an error page shown at `/` included) the site name link SHALL stay centred in the header, on the screen, and the menu SHALL come before it; on the home the header has no site name link (capability `site-layout`, "Site header") and shows only the menu.

#### Scenario: On the home
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML has, inside the header, the same `button` and `nav` as on the other pages, with the same content in the same order, and the header contains no link to `/` and not the text "Ricettario collaborativo"

### Requirement: Menu shared component and texts
The not-found and error pages SHALL get the menu from the shared layout, like the header (the static fallback page `src/error.html`, shown only when the layout itself fails, has no menu). The texts "Menu", "Chiudi il menu", "Ricette" and "Ingredienti" SHALL be defined once, in `src/lib/labels.ts`, and the menu SHALL be rendered by one shared component used by the shared layout, not by each page.

#### Scenario: One definition
- **WHEN** `src/lib/labels.ts`, the shared layout and the pages are read
- **THEN** the four texts are defined in `src/lib/labels.ts`, the layout renders the menu through one component, and no page under `src/routes/` other than the layout renders it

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

### Requirement: Menu on the card index
On the card index, while an index card is open, the menu button SHALL NOT be reachable (the card is modal) and the card's own closing rules are unchanged.

#### Scenario: Card index (manual)
- **WHEN** on `/schedario` the menu is opened and closed, then a card is opened and Escape is pressed
- **THEN** the menu opens and closes as on the other pages; with the card open the menu cannot be reached, and Escape closes the card as before; manual step in `docs/manual-steps.md`

