## MODIFIED Requirements

### Requirement: Saving is suspended
The save action of the flow SHALL refuse every request of a user who can add (capability `user-levels`) with HTTP 503 and one general error, "Per ora non si può aggiungere: la funzione tornerà presto.", without reading the request's body. It SHALL write nothing. The summary SHALL show the error like any other, and the draft SHALL stay in the browser.

#### Scenario: Complete draft refused
- **WHEN** a complete ingredient draft is posted to `?/save` of `/aggiungi/ingrediente/riepilogo`, and a complete recipe draft with a photo to `?/save` of `/aggiungi/ricetta/riepilogo`, on the production build
- **THEN** both answers have status 503 and that error, no link "Correggi" is shown for it, and the content folder and the database are unchanged

#### Scenario: Any body
- **WHEN** a body that is not a draft, or that fails while it is read, is posted to the same action
- **THEN** the answer is the same 503

#### Scenario: Unknown place
- **WHEN** the action `?/save` is posted at `/aggiungi/piatto/riepilogo`
- **THEN** the answer is HTTP 404
