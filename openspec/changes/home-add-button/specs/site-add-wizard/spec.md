## ADDED Requirements

### Requirement: Add choice page
The site SHALL serve at `/aggiungi` a page with the title "Aggiungi", one `h1` "Cosa vuoi aggiungere?", a link "Una ricetta" to `/aggiungi/ricetta` and a link "Un ingrediente" to `/aggiungi/ingrediente`, and a line saying an ingredient can also be added alone. It SHALL be rendered by the server and work without JavaScript.

#### Scenario: Page over HTTP
- **WHEN** `GET /aggiungi` is requested
- **THEN** the answer is HTTP 200, the `<title>` is "Aggiungi – Ricettario collaborativo", the page has exactly one `h1` "Cosa vuoi aggiungere?" and exactly two links in `main`: "Una ricetta" with `href="/aggiungi/ricetta"` and "Un ingrediente" with `href="/aggiungi/ingrediente"`

#### Scenario: Home button leads to it (manual)
- **WHEN** "+ Aggiungi" is clicked on the home
- **THEN** the choice page is shown; manual step in `docs/manual-steps.md`

## REMOVED Requirements

### Requirement: Choice page
**Reason**: the page is reached from the home button, not from the menu; its scenario "Menu entry leads to it" no longer holds.
**Migration**: replaced by "Add choice page", with the same behaviour of the page.
