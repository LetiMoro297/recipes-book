## MODIFIED Requirements

### Requirement: Not-found and error page
The site SHALL answer a request for a path that does not exist with HTTP 404 and a page, in the same style as the others, that tells in Italian that the page was not found and links to the home. Any other error raised while serving a page SHALL be shown in the same way with the status of the error and the Italian message "Qualcosa è andato storto." (without technical details). A request for a recipe page, which does not exist yet, is a not-found like any other, as is a request for an ingredient that is not in the database.

#### Scenario: Unknown path
- **WHEN** `GET /no-such-page` is requested over HTTP
- **THEN** the answer is HTTP 404 with an HTML page containing "Pagina non trovata" and a link to `/`

#### Scenario: Pages of the next changes
- **WHEN** `GET /ricette/pasta-aglio-olio` is requested over HTTP
- **THEN** the answer is HTTP 404 with the same page

#### Scenario: Unexpected error
- **WHEN** a page fails with an unexpected server error
- **THEN** the page shown has the header, the status 500 and the message "Qualcosa è andato storto." and no stack trace or internal message; checked in a component test of the error page, with status 404 and 500
