## MODIFIED Requirements

### Requirement: Current page in the menu
The entry whose link goes to the page being shown SHALL carry `aria-current="page"` and SHALL look different from the other entries (for example bold with an accent mark), in the palette of `src/app.css`. An entry is the current one when the path of the page (without query and hash) is exactly its path. On any other page, the screens of the flow below `/aggiungi` included, no entry is current.

#### Scenario: Current entry
- **WHEN** `GET /schedario`, `GET /ingredienti`, `GET /aggiungi`, `GET /`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /aggiungi/ricetta/title` are requested over HTTP
- **THEN** on `/schedario` only "Ricette" has `aria-current="page"`; on `/ingredienti` only "Ingredienti" has it; on `/aggiungi` only "Aggiungi" has it; on the other four no entry has `aria-current`

#### Scenario: Current entry from the path (checked on the pure function)
- **WHEN** the current entry is computed for the paths `/schedario`, `/ingredienti`, `/aggiungi`, `/`, `/ingredienti/aglio`, `/ricette/pasta-aglio-olio`, `/schedario/x` and `/aggiungi/ricetta`
- **THEN** the results are "Ricette", "Ingredienti", "Aggiungi", none, none, none, none and none

#### Scenario: Current entry looks different (manual)
- **WHEN** the menu is opened on `/schedario`, then on `/ingredienti`, then on `/aggiungi`
- **THEN** the entry of the current page is clearly told apart from the others; manual step in `docs/manual-steps.md`

### Requirement: Menu without JavaScript
The menu SHALL work without JavaScript: the menu button opens the drawer, the close button, Escape and a click outside close it, and every entry is a link that can be followed. The page SHALL rely on the HTML popover attributes for this, not on a script.

#### Scenario: Popover markup
- **WHEN** any page is requested over HTTP
- **THEN** the drawer `nav` has the `popover` attribute and an `id`, the menu button has `popovertarget` set to that `id`, and the close button has `popovertarget` set to that `id` and `popovertargetaction="hide"`

#### Scenario: JavaScript disabled (manual)
- **WHEN** JavaScript is disabled in DevTools, a page is reloaded, ☰ is clicked, then ✕, then ☰ and "Ricette"
- **THEN** the drawer opens and closes, and "Ricette" opens `/schedario`; manual step in `docs/manual-steps.md`

### Requirement: Menu button
Every page, including the not-found and error pages, SHALL show in its header, at the top left, a button showing "☰" (hidden from assistive technology) whose accessible name is "Menu". The button SHALL open a side drawer that comes from the left edge of the viewport, as tall as the viewport, over the page; the drawer SHALL NOT be shown until the button is used.

#### Scenario: On every page
- **WHEN** every page but the home is requested over HTTP: `GET /schedario`, `GET /ingredienti`, `GET /aggiungi`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` for an existing ingredient and recipe
- **THEN** each HTML has, inside the header and before the site name link, a `button` with `aria-label="Menu"` showing "☰" in an element with `aria-hidden="true"`, and a `nav` with `aria-label="Menu"` containing, in this order, a `button` with `aria-label="Chiudi il menu"` showing "✕" in an element with `aria-hidden="true"`, a link with `href="/schedario"` and the text "Ricette", a link with `href="/ingredienti"` and the text "Ingredienti", and a link with `href="/aggiungi"` and the text "Aggiungi"

### Requirement: Menu drawer content
The drawer SHALL be a navigation landmark with the accessible name "Menu" and SHALL hold, from top to bottom:
- a close button showing "✕" (hidden from assistive technology) whose accessible name is "Chiudi il menu";
- the entry "Ricette", a link to `/schedario` (`cardIndexPath`, capability `site-urls`);
- the entry "Ingredienti", a link to `/ingredienti` (`ingredientsPath`, capability `site-urls`);
- the entry "Aggiungi", a link to `/aggiungi` (`addPath`, capability `site-urls`).

#### Scenario: On every page
- **WHEN** every page but the home is requested over HTTP: `GET /schedario`, `GET /ingredienti`, `GET /aggiungi`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` for an existing ingredient and recipe
- **THEN** each HTML has, inside the header and before the site name link, a `button` with `aria-label="Menu"` showing "☰" in an element with `aria-hidden="true"`, and a `nav` with `aria-label="Menu"` containing, in this order, a `button` with `aria-label="Chiudi il menu"` showing "✕" in an element with `aria-hidden="true"`, a link with `href="/schedario"` and the text "Ricette", a link with `href="/ingredienti"` and the text "Ingredienti", and a link with `href="/aggiungi"` and the text "Aggiungi"

### Requirement: Menu shared component and texts
The not-found and error pages SHALL get the menu from the shared layout, like the header (the static fallback page `src/error.html`, shown only when the layout itself fails, has no menu). The texts "Menu", "Chiudi il menu", "Ricette", "Ingredienti" and "Aggiungi" SHALL be defined once, in `src/lib/labels.ts`, and the menu SHALL be rendered by one shared component used by the shared layout, not by each page.

#### Scenario: One definition
- **WHEN** `src/lib/labels.ts`, the shared layout and the pages are read
- **THEN** the five texts are defined in `src/lib/labels.ts`, the layout renders the menu through one component, and no page under `src/routes/` other than the layout renders it
