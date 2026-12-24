# Spec Delta

## MODIFIED Requirements

### Requirement: Add choice page
The site SHALL serve at `/aggiungi` a page with the title "Aggiungi", one `h1` "Cosa vuoi aggiungere?", a link "Una ricetta" to `/aggiungi/ricetta` and a link "Un ingrediente" to `/aggiungi/ingrediente`, and a line saying an ingredient can also be added alone. It SHALL be rendered by the server and work without JavaScript.

#### Scenario: Page over HTTP
- **WHEN** `GET /aggiungi` is requested
- **THEN** the answer is HTTP 200, the `<title>` is "Aggiungi – Ricettario collaborativo", the page has exactly one `h1` "Cosa vuoi aggiungere?" and exactly two links in `main`: "Una ricetta" with `href="/aggiungi/ricetta"` and "Un ingrediente" with `href="/aggiungi/ingrediente"`

#### Scenario: Notice before starting
- **WHEN** `GET /aggiungi` is requested
- **THEN** `main` has no notice: nothing says that saving is suspended

#### Scenario: Home button leads to it (manual)
- **WHEN** "+ Aggiungi" is clicked on the home
- **THEN** the choice page is shown; checked by the browser tests (`tests/e2e/browser/`)

### Requirement: Save action
The action `?/save` of the `riepilogo` screens SHALL validate the draft again on the server, save it (capability `content-add-save`) and answer 303 to the page of the new recipe or ingredient. A refused draft SHALL answer HTTP 400 with all its errors and write nothing. The draft in the browser SHALL be discarded only after a successful save.

#### Scenario: Recipe saved
- **WHEN** a user with the level `add` posts a complete recipe draft "Torta al limone" to `/aggiungi/ricetta/riepilogo?/save` on the production build
- **THEN** the answer is 303 to `/ricette/torta-al-limone`, which answers HTTP 200

#### Scenario: Ingredient saved
- **WHEN** a complete ingredient draft "Zenzero" is posted to `/aggiungi/ingrediente/riepilogo?/save`
- **THEN** the answer is 303 to `/ingredienti/zenzero`

#### Scenario: Refused
- **WHEN** a draft with the title of an existing recipe, a draft with an unknown course, and the text `{` are posted
- **THEN** each answers HTTP 400 with the Italian errors in the page, the first two with a link "Correggi", and the database is unchanged

#### Scenario: Unknown place
- **WHEN** the action `?/save` is posted at `/aggiungi/piatto/riepilogo` and at `/aggiungi/ricetta/title`
- **THEN** both answer HTTP 404

#### Scenario: From the browser (manual)
- **WHEN** a complete recipe with a new ingredient is saved from the summary
- **THEN** its page opens, and `/aggiungi` offers "Una ricetta" and no "Riprendi"; checked by the browser tests (`tests/e2e/browser/`), which press the buttons from the keyboard; that they respond to a click or tap is a manual step in `docs/manual-steps.md`
