## MODIFIED Requirements

### Requirement: Site header and identity
Every page, including the not-found and error pages, SHALL show a header. On every page except the home, the header SHALL show the site name "Ricettario collaborativo" as a link to `/`. On the home (`/`) the header bar SHALL be shown without the site-name link: there the site name is the embroidered title, the page's only `h1` (capability `cookbook-home`). The interface text SHALL be Italian and the HTML `lang` attribute SHALL be `it`. The site name SHALL be defined in one place for the code (`src/lib/site.ts`). The PWA manifest `name` SHALL be "Ricettario collaborativo", its `short_name` "Ricettario", and its `theme_color` and `background_color` and the `theme-color` meta tag SHALL match the palette (the same `theme_color` in both). The icons do not change.

#### Scenario: Header on the home
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML has `<html lang="it">` and a `header` element containing no link to `/` and not the text "Ricettario collaborativo", and the page has exactly one `h1`, read as "Ricettario collaborativo"

#### Scenario: Header on another page
- **WHEN** `GET /schedario` is requested over HTTP
- **THEN** the HTML has `<html lang="it">` and a header containing a link to `/` whose text is "Ricettario collaborativo"

#### Scenario: Header on the error page
- **WHEN** an unknown path is requested over HTTP
- **THEN** the answer is HTTP 404 and its HTML contains a header with a link to `/` whose text is "Ricettario collaborativo"

#### Scenario: Manifest identity
- **WHEN** `/manifest.webmanifest` is requested over HTTP
- **THEN** its `name` is "Ricettario collaborativo", its `short_name` is "Ricettario", and its `theme_color` is the content of the `theme-color` meta tag of `GET /`
