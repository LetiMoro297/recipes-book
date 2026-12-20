## MODIFIED Requirements

### Requirement: Site command sequence
`npm run site [browser]` SHALL show the site of the current checkout in a browser, in this order: (1) bring the data up to date as `npm start` does; (2) build; (3) start the server, with the same `HOST` (default `127.0.0.1`) and `PORT` (default 3000) as `npm start`; (4) once the server answers `GET /` with HTTP 200, open the site, and never before.

#### Scenario: Opened only once the server answers
- **WHEN** the fake `open` records, at the moment it is called, whether `GET /` on the site's port answers 200
- **THEN** the record says it did

#### Scenario: Whole chain
- **WHEN** `npm run site firefox` is run in a checkout with valid content
- **THEN** it imports the content, builds, starts the server and opens `http://localhost:3000` in Firefox only after the server answers (manual step in `docs/manual-steps.md`)
