## REMOVED Requirements

### Requirement: Menu button and drawer on every page
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Opening and closing the menu
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: Menu button
Every page, including the not-found and error pages, SHALL show in its header, at the top left, a button showing "☰" (hidden from assistive technology) whose accessible name is "Menu". The button SHALL open a side drawer that comes from the left edge of the viewport, as tall as the viewport, over the page; the drawer SHALL NOT be shown until the button is used.

#### Scenario: On every page
- **WHEN** every page but the home is requested over HTTP: `GET /schedario`, `GET /ingredienti`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` are requested over HTTP for an existing ingredient and recipe
- **THEN** each HTML has, inside the header and before the site name link, a `button` with `aria-label="Menu"` showing "☰" in an element with `aria-hidden="true"`, and a `nav` with `aria-label="Menu"` containing, in this order, a `button` with `aria-label="Chiudi il menu"` showing "✕" in an element with `aria-hidden="true"`, a link with `href="/schedario"` and the text "Ricette", and a link with `href="/ingredienti"` and the text "Ingredienti"

### Requirement: Menu drawer content
The drawer SHALL be a navigation landmark with the accessible name "Menu" and SHALL hold, from top to bottom:
- a close button showing "✕" (hidden from assistive technology) whose accessible name is "Chiudi il menu";
- the entry "Ricette", a link to `/schedario` (`cardIndexPath`, capability `site-urls`);
- the entry "Ingredienti", a link to `/ingredienti` (`ingredientsPath`, capability `site-urls`).

#### Scenario: On every page
- **WHEN** every page but the home is requested over HTTP: `GET /schedario`, `GET /ingredienti`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` are requested over HTTP for an existing ingredient and recipe
- **THEN** each HTML has, inside the header and before the site name link, a `button` with `aria-label="Menu"` showing "☰" in an element with `aria-hidden="true"`, and a `nav` with `aria-label="Menu"` containing, in this order, a `button` with `aria-label="Chiudi il menu"` showing "✕" in an element with `aria-hidden="true"`, a link with `href="/schedario"` and the text "Ricette", and a link with `href="/ingredienti"` and the text "Ingredienti"

### Requirement: Menu button at the screen edge
The menu button SHALL sit at the left edge of the screen, not of the content column: on a wide screen it is not inside the column of limited width the page content sits in, and the header bar spans the full width of the screen.

#### Scenario: Button at the screen edge (manual)
- **WHEN** a page with the site name (for example `/schedario`) and the home are opened at 360 and at 1280 pixels wide, then at 1920 pixels wide, and the menu is opened
- **THEN** at every width ☰ is at the left edge of the screen, not above the left edge of the content column; the header bar spans the full width; the site name is centred on the screen (and so on the content column) and does not overlap ☰; the drawer comes from the left edge of the screen, as before; manual step in `README.md`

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
- **THEN** each ☰ click opens the drawer from the left with the page dimmed behind it; ✕ and the click outside close it; "Ingredienti" opens `/ingredienti` with the drawer closed; manual step in `README.md`

### Requirement: Menu focus
Opening the drawer SHALL move the focus into it, on the close button; Tab and Shift+Tab move through its close button and its entries; when the focus leaves the drawer, the drawer closes; closing it with the close button, Escape or a click outside SHALL return the focus to the menu button.

#### Scenario: Keyboard and focus (manual)
- **WHEN** ☰ is reached with Tab and activated with Enter, Tab is pressed until the focus leaves the drawer, then ☰ is activated with Space and Escape is pressed
- **THEN** after Enter the drawer is open and the focus is on ✕, and Tab reaches "Ricette" then "Ingredienti"; when the focus leaves the drawer it closes; after Escape the drawer is closed and the focus is on ☰; the accessibility pane of DevTools shows ☰ as expanded only while the drawer is open; manual step in `README.md`

### Requirement: Menu on the card index
On the card index, while an index card is open, the menu button SHALL NOT be reachable (the card is modal) and the card's own closing rules are unchanged.

#### Scenario: Card index (manual)
- **WHEN** on `/schedario` the menu is opened and closed, then a card is opened and Escape is pressed
- **THEN** the menu opens and closes as on the other pages; with the card open the menu cannot be reached, and Escape closes the card as before; manual step in `README.md`
