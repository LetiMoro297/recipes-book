# Spec Delta

## ADDED Requirements

### Requirement: Saving is suspended
The save action of the flow SHALL refuse every request with HTTP 503 and one general error, "Per ora non si può aggiungere: la funzione tornerà presto.", without reading the request's body. It SHALL write nothing. The summary SHALL show the error like any other, and the draft SHALL stay in the browser.

#### Scenario: Complete draft refused
- **WHEN** a complete ingredient draft is posted to `?/save` of `/aggiungi/ingrediente/riepilogo`, and a complete recipe draft with a photo to `?/save` of `/aggiungi/ricetta/riepilogo`, on the production build
- **THEN** both answers have status 503 and that error, no link "Correggi" is shown for it, and the content folder and the database are unchanged

#### Scenario: Any body
- **WHEN** a body that is not a draft, or that fails while it is read, is posted to the same action
- **THEN** the answer is the same 503

#### Scenario: Unknown place
- **WHEN** the action `?/save` is posted at `/aggiungi/piatto/riepilogo`
- **THEN** the answer is HTTP 404

## MODIFIED Requirements

### Requirement: Errors link to the screen
The summary SHALL show the errors of a refused save in Italian, above the form and in a `role="alert"` region under the heading "L'ingrediente non è stato salvato:" or "La ricetta non è stata salvata:", each error whose screen exists with a link "Correggi" to it (to the entry's own screen when the error names one). The stored draft SHALL be discarded only when the save succeeded.

#### Scenario: Error with a link
- **WHEN** the ingredient summary is rendered with the failure `{ errors: [{ field: 'name', message: 'L\'id "zenzero" esiste già: scegli un altro nome.' }] }`
- **THEN** the message is in a `role="alert"` region with a link "Correggi" to `/aggiungi/ingrediente/name`; an error with no field has the message and no link

#### Scenario: Error of an entry
- **WHEN** the recipe summary is rendered with the errors `{ field: 'ingredients', entry: { number: 2, field: 'unit' }, message: 'Ingrediente 2: "kg" non è tra le scelte possibili.' }`, `{ field: 'new_ingredients', entry: { number: 1, field: 'category' }, message: '…' }` and `{ field: 'title', message: '…' }`
- **THEN** the heading is "La ricetta non è stata salvata:" and the links "Correggi" go to `/aggiungi/ricetta/ingredients/2/unit`, `/aggiungi/ricetta/new_ingredients/1/category` and `/aggiungi/ricetta/title`

#### Scenario: Draft kept on failure (manual)
- **WHEN** a complete recipe is saved, the refusal is shown and the tab is reloaded
- **THEN** the answers are still there, and `/aggiungi` offers "Riprendi" for the recipe; manual step in `docs/manual-steps.md`

### Requirement: One write seam
The pages and the action of the flow SHALL write nothing: no module under `src/routes/` or `src/lib/add-content/` writes a file or a row of the database.

#### Scenario: No file writes
- **WHEN** the source files under `src/routes/aggiungi/` and `src/lib/add-content/` are read
- **THEN** none imports `node:fs` or `fs`, and none inserts, updates or deletes in the database; checked in a unit test

### Requirement: The recipe draft is validated again on the server
The server code SHALL have a parser of the untrusted recipe draft that keeps only the catalogue's keys, each of the right type and passing `checkAnswer` with the database's options; requires both groups answers; checks every list entry with `entryProblem`; accepts a new ingredient only if its id is the id of its name, and each pending one only with its required answers valid. It SHALL answer an invalid draft with Italian errors and never throw.

#### Scenario: Tampered lists
- **WHEN** the parser gets drafts that, each from a valid one, change: line 2 to `{ingredient: 'aglio', unit: 'g'}` (unit without quantity), line 2 to a unit `zzz`, line 1 to an ingredient neither in the database nor registered, a group on the first line only of a grouped list, `lines_grouped` removed, a step with no text, an empty `steps`
- **THEN** each is refused with an Italian error for that entry or field, for entries prefixed by its name ("Ingrediente 2: …") and with its `entry` set

#### Scenario: Tampered new ingredients
- **WHEN** the parser gets drafts that change `new_ingredients` to `{peperoncino: 'Zenzero'}`, drop `ingredient_drafts`, give `peperoncino` the `category: 'zzz'`, or remove its `cost`
- **THEN** the first is refused with "La bozza inviata non è valida.", the others with errors for `new_ingredients` and the entry position and field of that ingredient

#### Scenario: Not a draft
- **WHEN** the parser gets a text that is not JSON, `[]`, `null` and an object with `__proto__` keys
- **THEN** each is refused with "La bozza inviata non è valida." or the errors of the missing answers

### Requirement: Upload too large
The summary SHALL refuse to send photos over 100 000 000 bytes in total, with "Le foto pesano troppo: al massimo 100 MB in tutto.". When no valid answer arrives, the summary SHALL show "L'invio non è riuscito: le foto potrebbero pesare troppo (al massimo 100 MB in tutto).", staying on the page with the answers and the photos kept.

#### Scenario: Total size (checked on the function)
- **WHEN** the size check gets photos of 60 000 000 and 40 000 000 bytes, then of 60 000 000 and 40 000 001
- **THEN** the first is accepted and the second gives the error

#### Scenario: Body refused by the server
- **WHEN** the action gets a request whose body fails while it is read
- **THEN** the answer is the 503 of "Saving is suspended", since the body is never read

#### Scenario: Server stopped (manual)
- **WHEN** the server is stopped and "Salva la ricetta" is pressed with a photo chosen, then the server is started and it is pressed again
- **THEN** the first shows the error on the summary with the photo still chosen, the second the refusal of "Saving is suspended"; manual step in `docs/manual-steps.md`

### Requirement: Add choice page
The site SHALL serve at `/aggiungi` a page with the title "Aggiungi", one `h1` "Cosa vuoi aggiungere?", a notice that saving is suspended for now, a link "Una ricetta" to `/aggiungi/ricetta` and a link "Un ingrediente" to `/aggiungi/ingrediente`, and a line saying an ingredient can also be added alone. It SHALL be rendered by the server and work without JavaScript.

#### Scenario: Page over HTTP
- **WHEN** `GET /aggiungi` is requested
- **THEN** the answer is HTTP 200, the `<title>` is "Aggiungi – Ricettario collaborativo", the page has exactly one `h1` "Cosa vuoi aggiungere?" and exactly two links in `main`: "Una ricetta" with `href="/aggiungi/ricetta"` and "Un ingrediente" with `href="/aggiungi/ingrediente"`

#### Scenario: Notice before starting
- **WHEN** `GET /aggiungi` is requested
- **THEN** `main` has, before the two links, the text "Per ora non si può salvare: la funzione tornerà presto. Le risposte restano in questo browser."

#### Scenario: Home button leads to it (manual)
- **WHEN** "+ Aggiungi" is clicked on the home
- **THEN** the choice page is shown; manual step in `docs/manual-steps.md`

## REMOVED Requirements

### Requirement: Ingredient save
**Reason**: It wrote YAML files, no longer the source of truth (ADR 0005).
**Migration**: See "Saving is suspended"; `cloud-add` saves to the database.

### Requirement: Recipe save
**Reason**: As for "Ingredient save".
**Migration**: See "Saving is suspended"; `cloud-add` saves to the database.

### Requirement: Photos saved with the content
**Reason**: Nothing is saved.
**Migration**: `cloud-add` stores photos in the database.

### Requirement: Uploaded photos shrunk to fit
**Reason**: `sharp` does not run on Workers and no photo is saved.
**Migration**: `cloud-add` shrinks photos in the browser.

### Requirement: Unreadable photo refused
**Reason**: The server no longer reads photos.
**Migration**: `cloud-add` defines its own check.
