## MODIFIED Requirements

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
