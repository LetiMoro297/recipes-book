## REMOVED Requirements

### Requirement: Not-found and error page
**Reason**: The requirement mentioned a recipe page that "does not exist yet" and a scenario for "pages of the next changes"; no page is left to come, so it is rewritten under a new name.
**Migration**: See "Not-found and error pages" below, which keeps every other statement and scenario.

## ADDED Requirements

### Requirement: Not-found and error pages
The site SHALL answer a request for a path that does not exist with HTTP 404 and a page, in the same style as the others, that tells in Italian that the page was not found and links to the home. Any other error raised while serving a page SHALL be shown in the same way with the status of the error and the Italian message "Qualcosa è andato storto." (without technical details). A request for a recipe or an ingredient that is not in the database is a not-found like any other.

#### Scenario: Unknown path
- **WHEN** `GET /no-such-page` is requested over HTTP
- **THEN** the answer is HTTP 404 with an HTML page containing "Pagina non trovata" and a link to `/`

#### Scenario: Unknown recipe
- **WHEN** `GET /ricette/no-such-recipe` is requested over HTTP and no recipe has that id
- **THEN** the answer is HTTP 404 with the same page

#### Scenario: Unexpected error
- **WHEN** a page fails with an unexpected server error
- **THEN** the page shown has the header, the status 500 and the message "Qualcosa è andato storto." and no stack trace or internal message; checked in a component test of the error page, with status 404 and 500
