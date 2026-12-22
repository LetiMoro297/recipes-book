## MODIFIED Requirements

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
- for the owner only, the entry "Gestione utenti", a link to `/utenti`;
- a button "Esci" that signs out (capability `site-access`).

It SHALL hold no other entry.

#### Scenario: On every page
- **WHEN** a signed-in user who is not the owner requests every page but the home: `GET /schedario`, `GET /ingredienti`, `GET /aggiungi`, `GET /ingredienti/aglio`, `GET /ricette/pasta-aglio-olio` and `GET /no-such-page` for an existing ingredient and recipe
- **THEN** the `nav` with `aria-label="Menu"` of each HTML contains exactly one close button, two links, `/schedario` "Ricette" then `/ingredienti` "Ingredienti", and then a form with `method="post"` and `action="/esci"` whose button is "Esci"

#### Scenario: Owner
- **WHEN** the owner requests `/utenti`
- **THEN** the `nav` has a third link, `/utenti` "Gestione utenti", after "Ingredienti" and with `aria-current="page"`

#### Scenario: Look (manual)
- **WHEN** the owner opens the menu
- **THEN** "Esci" reads as part of the menu and is told apart from the page links; manual step in `docs/manual-steps.md`
