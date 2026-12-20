## REMOVED Requirements

### Requirement: Site header and identity
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Back link
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: Site header
Every page, including the not-found and error pages, SHALL show a header. On every page except the home, the header SHALL show the site name "Ricettario collaborativo" as a link to `/`. On the home (`/`) the header bar SHALL be shown without the site-name link: there the site name is the embroidered title, the page's only `h1` (capability `cookbook-home`). The interface text SHALL be Italian and the HTML `lang` attribute SHALL be `it`.

#### Scenario: Header on the home
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML has `<html lang="it">` and a `header` element containing no link to `/` and not the text "Ricettario collaborativo", and the page has exactly one `h1`, read as "Ricettario collaborativo"

#### Scenario: Header on another page
- **WHEN** `GET /schedario` is requested over HTTP
- **THEN** the HTML has `<html lang="it">` and a header containing a link to `/` whose text is "Ricettario collaborativo"

#### Scenario: Header on the error page
- **WHEN** an unknown path is requested over HTTP
- **THEN** the answer is HTTP 404 and its HTML contains a header with a link to `/` whose text is "Ricettario collaborativo"

### Requirement: Site name and manifest identity
The site name SHALL be defined in one place for the code (`src/lib/site.ts`). The PWA manifest `name` SHALL be "Ricettario collaborativo", its `short_name` "Ricettario", and its `theme_color` and `background_color` and the `theme-color` meta tag SHALL match the palette (the same `theme_color` in both). The icons do not change.

#### Scenario: Manifest identity
- **WHEN** `/manifest.webmanifest` is requested over HTTP
- **THEN** its `name` is "Ricettario collaborativo", its `short_name` is "Ricettario", and its `theme_color` is the content of the `theme-color` meta tag of `GET /`

### Requirement: Back link element
The recipe page and the ingredient page SHALL show, as the first element of their content (above the photo), a back link: the arrow "←" (hidden from assistive technology) followed by a text. The link SHALL be a plain link (no JavaScript, no browser history), in the paper cookbook look (palette colours of `src/app.css` only).

#### Scenario: Look (manual)
- **WHEN** a recipe page and an ingredient page are opened at 360 and at 1280 pixels wide
- **THEN** the link reads as a link in the cookbook palette and sits at the top of the content column; on the ingredient page clicking it opens the ingredient list, on the recipe page it opens the card index with that recipe's card open; manual step in `README.md`

### Requirement: Back link targets
On the ingredient page the back link text SHALL be "Ingredienti" and the link SHALL go to the ingredient list, `ingredientsPath` (`/ingredienti`, capability `site-urls`). On the recipe page the text SHALL be "Scheda ricetta" and the link SHALL go to the recipe's card in the card index, `cardPath(id)` (`/schedario#<id>`, capability `site-urls`).

#### Scenario: On the two pages
- **WHEN** `GET /ingredienti/aglio` and `GET /ricette/pasta-aglio-olio` are requested over HTTP for an existing ingredient and recipe
- **THEN** on the ingredient page the first element of the page content is a link with `href="/ingredienti"` showing "←" and the text "Ingredienti", before the photo, and the page does not contain "Torna alla home"; on the recipe page it is a link with `href="/schedario#pasta-aglio-olio"` and the text "Scheda ricetta", before the photo, and the recipe page does not contain "Torna alla home"

### Requirement: Back link component
The back link texts SHALL be defined once, in `src/lib/labels.ts`. The link SHALL be rendered by one shared component, `src/lib/BackLink.svelte`, used by both pages with the target and the text as its inputs.

#### Scenario: One definition
- **WHEN** the two pages and `src/lib/labels.ts` are read
- **THEN** the texts "Ingredienti" and "Scheda ricetta" are defined in `src/lib/labels.ts`, not written in either page, and both pages use `BackLink.svelte` instead of writing the link themselves

### Requirement: Back link not elsewhere
The home, the card index and the ingredient list SHALL NOT show the back link in their content, and the not-found and error pages keep their own link to the home, unchanged. The back button fixed at the bottom right of every page but the home (capability `back-button`) is a different element, outside the page content, and is not this link.

#### Scenario: Not elsewhere
- **WHEN** `GET /`, `GET /schedario` and `GET /ingredienti` are requested over HTTP
- **THEN** the `<main>` element of none of the three HTML contains the back link arrow "←" nor the text "Scheda ricetta"
