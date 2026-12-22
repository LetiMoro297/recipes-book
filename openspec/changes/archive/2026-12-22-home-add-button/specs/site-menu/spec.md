## MODIFIED Requirements

### Requirement: Current page in the menu
The entry whose link goes to the page being shown SHALL carry `aria-current="page"` and SHALL look different from the other entries (for example bold with an accent mark), in the palette of `src/app.css`. An entry is the current one when the path of the page (without query and hash) is exactly its path. On any other page, `/aggiungi` and the screens below it included, no entry is current.

#### Scenario: Current entry
- **WHEN** `GET /schedario`, `GET /ingredienti`, `GET /aggiungi`, `GET /`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /aggiungi/ricetta/title` are requested over HTTP
- **THEN** on `/schedario` only "Ricette" has `aria-current="page"`; on `/ingredienti` only "Ingredienti" has it; on the other five no entry has `aria-current`

#### Scenario: Current entry from the path (checked on the pure function)
- **WHEN** the current entry is computed for the paths `/schedario`, `/ingredienti`, `/aggiungi`, `/`, `/ingredienti/aglio`, `/ricette/pasta-aglio-olio`, `/schedario/x` and `/aggiungi/ricetta`
- **THEN** the results are "Ricette", "Ingredienti", none, none, none, none, none and none

#### Scenario: Current entry looks different (manual)
- **WHEN** the menu is opened on `/schedario`, then on `/ingredienti`
- **THEN** the entry of the current page is clearly told apart from the other; manual step in `docs/manual-steps.md`

### Requirement: Menu button
Every page, including the not-found and error pages, SHALL show in its header, at the top left, a button showing "☰" (hidden from assistive technology) whose accessible name is "Menu". The button SHALL open a side drawer that comes from the left edge of the viewport, as tall as the viewport, over the page; the drawer SHALL NOT be shown until the button is used.

#### Scenario: On every page
- **WHEN** every page but the home is requested over HTTP: `GET /schedario`, `GET /ingredienti`, `GET /aggiungi`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` for an existing ingredient and recipe
- **THEN** each HTML has, inside the header and before the site name link, a `button` with `aria-label="Menu"` showing "☰" in an element with `aria-hidden="true"`, and a `nav` with `aria-label="Menu"` containing, in this order, a `button` with `aria-label="Chiudi il menu"` showing "✕" in an element with `aria-hidden="true"`, a link with `href="/schedario"` and the text "Ricette", and a link with `href="/ingredienti"` and the text "Ingredienti", and no link to `/aggiungi`

### Requirement: Menu drawer content
The drawer SHALL be a navigation landmark with the accessible name "Menu" and SHALL hold, from top to bottom:
- a close button showing "✕" (hidden from assistive technology) whose accessible name is "Chiudi il menu";
- the entry "Ricette", a link to `/schedario` (`cardIndexPath`, capability `site-urls`);
- the entry "Ingredienti", a link to `/ingredienti` (`ingredientsPath`, capability `site-urls`).

It SHALL hold no other entry.

#### Scenario: On every page
- **WHEN** every page but the home is requested over HTTP: `GET /schedario`, `GET /ingredienti`, `GET /aggiungi`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` for an existing ingredient and recipe
- **THEN** the `nav` with `aria-label="Menu"` of each HTML contains exactly one close button and two links, `/schedario` "Ricette" then `/ingredienti` "Ingredienti"

### Requirement: Menu shared component and texts
The not-found and error pages SHALL get the menu from the shared layout, like the header (the static fallback page `src/error.html`, shown only when the layout itself fails, has no menu). The texts "Menu", "Chiudi il menu", "Ricette" and "Ingredienti" SHALL be defined once, in `src/lib/labels.ts`, and the menu SHALL be rendered by one shared component used by the shared layout, not by each page.

#### Scenario: One definition
- **WHEN** `src/lib/labels.ts`, the shared layout and the pages are read
- **THEN** the four texts are defined in `src/lib/labels.ts`, the layout renders the menu through one component, and no page under `src/routes/` other than the layout renders it
