## ADDED Requirements

### Requirement: No back links
No page SHALL have a back link "← …" in its content: going up is the back button (capability `back-button`). The not-found and error pages keep their own link "Torna alla home".

#### Scenario: No link in the content
- **WHEN** `GET /`, `GET /schedario`, `GET /ingredienti`, `GET /ingredienti/aglio` and `GET /ricette/pasta-aglio-olio` are requested over HTTP
- **THEN** the `<main>` element of none of them contains "←" nor the text "Scheda ricetta", and the recipe page has no link to `/schedario#pasta-aglio-olio`

## REMOVED Requirements

### Requirement: Back link element
**Reason**: The back button goes up to the same place.
**Migration**: Use the back button; see "No back links".

### Requirement: Back link targets
**Reason**: The back button goes up to the same place.
**Migration**: Use the back button; see "No back links".

### Requirement: Back link component
**Reason**: The back button goes up to the same place.
**Migration**: Use the back button; see "No back links".

### Requirement: Back link not elsewhere
**Reason**: The back button goes up to the same place.
**Migration**: Use the back button; see "No back links".
