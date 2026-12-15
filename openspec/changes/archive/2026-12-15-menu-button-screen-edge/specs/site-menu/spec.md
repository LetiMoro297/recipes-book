## MODIFIED Requirements

### Requirement: Menu button and drawer on every page
Every page, including the not-found and error pages, SHALL show in its header, at the top left, a button showing "☰" (hidden from assistive technology) whose accessible name is "Menu". The button SHALL sit at the left edge of the screen, not of the content column: on a wide screen it is not inside the column of limited width the page content sits in, and the header bar spans the full width of the screen. On every page except the home (an error page shown at `/` included) the site name link stays centred in the header, on the screen, and the menu comes before it; on the home the header has no site name link (capability `site-layout`, "Site header and identity") and shows only the menu. The button SHALL open a side drawer that comes from the left edge of the viewport, as tall as the viewport, over the page. The drawer SHALL be a navigation landmark with the accessible name "Menu" and SHALL hold, from top to bottom:
- a close button showing "✕" (hidden from assistive technology) whose accessible name is "Chiudi il menu";
- the entry "Ricette", a link to `/schedario` (`cardIndexPath`, capability `site-urls`);
- the entry "Ingredienti", a link to `/ingredienti` (`ingredientsPath`, capability `site-urls`).

The not-found and error pages get it from the shared layout, like the header (the static fallback page `src/error.html`, shown only when the layout itself fails, has no menu). The drawer SHALL NOT be shown until the button is used. The texts "Menu", "Chiudi il menu", "Ricette" and "Ingredienti" SHALL be defined once, in `src/lib/labels.ts`, and the menu SHALL be rendered by one shared component used by the shared layout, not by each page.

#### Scenario: On every page
- **WHEN** every page but the home is requested over HTTP: `GET /schedario`, `GET /ingredienti`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` are requested over HTTP for an existing ingredient and recipe
- **THEN** each HTML has, inside the header and before the site name link, a `button` with `aria-label="Menu"` showing "☰" in an element with `aria-hidden="true"`, and a `nav` with `aria-label="Menu"` containing, in this order, a `button` with `aria-label="Chiudi il menu"` showing "✕" in an element with `aria-hidden="true"`, a link with `href="/schedario"` and the text "Ricette", and a link with `href="/ingredienti"` and the text "Ingredienti"

#### Scenario: On the home
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML has, inside the header, the same `button` and `nav` as on the other pages, with the same content in the same order, and the header contains no link to `/` and not the text "Ricettario collaborativo"

#### Scenario: One definition
- **WHEN** `src/lib/labels.ts`, the shared layout and the pages are read
- **THEN** the four texts are defined in `src/lib/labels.ts`, the layout renders the menu through one component, and no page under `src/routes/` other than the layout renders it

#### Scenario: Button at the screen edge (manual)
- **WHEN** a page with the site name (for example `/schedario`) and the home are opened at 360 and at 1280 pixels wide, then at 1920 pixels wide, and the menu is opened
- **THEN** at every width ☰ is at the left edge of the screen, not above the left edge of the content column; the header bar spans the full width; the site name is centred on the screen (and so on the content column) and does not overlap ☰; the drawer comes from the left edge of the screen, as before; manual step in `README.md`
