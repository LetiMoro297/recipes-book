# site-layout Specification

## Purpose
Defines the shared look of the site (a paper cookbook, diet colours), its Italian header and identity, page titles and the not-found and error page.
## Requirements
### Requirement: Paper cookbook look
Every page SHALL have the look of a paper cookbook: a cream/ivory background, warm brown text, warm pastel colours, serif headings and a light vintage touch. The colours SHALL be defined once, as CSS custom properties in one global stylesheet (`src/app.css`), and the pages SHALL use them instead of repeating values. The body text and its background SHALL have a contrast ratio of at least 4.5:1.

#### Scenario: Palette defined once
- **WHEN** the global stylesheet is read
- **THEN** it defines custom properties for the page background (`--color-paper`) and the text (`--color-ink`), the contrast ratio between the two is at least 4.5:1, and the headings use a serif font stack

#### Scenario: Look on a page (manual)
- **WHEN** `/` is opened in a browser on the production build
- **THEN** the page has a cream background, warm brown text and serif headings, as described above; manual step in `docs/manual-steps.md`

### Requirement: Diet colours
The global stylesheet SHALL define the diet colours once, for reuse by every page that shows a diet. For each diet code (`vegan`, `vegetarian`, `none`) it SHALL define a strong colour `--diet-<code>` (text, borders) and a soft colour `--diet-<code>-soft` (backgrounds): vegan is green; vegetarian is a lighter green (strong) with a warm yellow (soft); none is terracotta (a warm red/orange).

#### Scenario: Three diets defined
- **WHEN** the global stylesheet is read
- **THEN** it defines `--diet-vegan`, `--diet-vegan-soft`, `--diet-vegetarian`, `--diet-vegetarian-soft`, `--diet-none` and `--diet-none-soft`, and the list of the three diet codes is the one of `src/lib/content-codes.ts`

#### Scenario: Colours distinguishable (manual)
- **WHEN** the six values are looked at in DevTools (`:root` computed styles) or applied to swatches
- **THEN** vegan reads as green, vegetarian as lighter green with warm yellow, none as red/orange, and the three diets are told apart at a glance; manual step in `docs/manual-steps.md`

### Requirement: Page titles
Every page SHALL have a `<title>`. The home page's title is the site name; the title of any other page is "<page title> – Ricettario collaborativo" (en dash).

#### Scenario: Home title
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML `<title>` is "Ricettario collaborativo"

#### Scenario: Not-found title
- **WHEN** an unknown path is requested over HTTP
- **THEN** the HTML `<title>` is "Pagina non trovata – Ricettario collaborativo"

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

### Requirement: Page fills the viewport
The shared layout SHALL NOT leave an empty area under the content of a page. The page SHALL be at least as tall as the viewport, so a short page fills it with the paper background and needs no scrolling, and a long page ends with its content plus the bottom padding that keeps room for the back button (capability `back-button`), with no other extra scroll height. This SHALL hold for every page, including the not-found and error pages, and SHALL be done in the shared layout, not per page.

#### Scenario: Rule in the shared layout
- **WHEN** the shared layout (`src/routes/+layout.svelte`) and the global stylesheet (`src/app.css`) are read
- **THEN** the page column has a minimum height of the viewport with the content area growing, the bottom padding is just enough for the back button (at least 4.5rem, at most 6rem), and no page component sets a fixed height or margin to fill the screen

#### Scenario: Short and long pages (manual)
- **WHEN** a short page (`/no-such-page`, an ingredient with few parts) and a long page (a recipe with many steps) are opened at 360 and at 1280 pixels wide
- **THEN** the short page fills the viewport with no scrolling, and the long page ends right after its content and the room of the back button; manual step in `docs/manual-steps.md`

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

### Requirement: Viewport meta tag
Both HTML shells, `src/app.html` and `src/error.html`, SHALL declare `<meta name="viewport" content="width=device-width, initial-scale=1">`, so that a phone shows the page at its own width and not zoomed out.

#### Scenario: Tag in both shells
- **WHEN** `src/app.html` and `src/error.html` are read
- **THEN** each contains a `meta` element named `viewport` whose content is `width=device-width, initial-scale=1`; checked in a unit test

### Requirement: Centred content column
On a wide screen the content of every page SHALL sit in one column of limited width, centred horizontally, defined once in the shared stylesheet (`src/app.css`) by the `.page` class and not per page.

#### Scenario: Column rule in the shared styles
- **WHEN** the global stylesheet and the shared layout are read
- **THEN** the `.page` rule has a `max-width` and automatic left and right margins, and `src/routes/+layout.svelte` gives the class `page` to its `main` element; checked in a unit test

### Requirement: No back links
No page SHALL have a back link "← …" in its content: going up is the back button (capability `back-button`). The not-found and error pages keep their own link "Torna alla home".

#### Scenario: No link in the content
- **WHEN** `GET /`, `GET /schedario`, `GET /ingredienti`, `GET /ingredienti/aglio` and `GET /ricette/pasta-aglio-olio` are requested over HTTP
- **THEN** the `<main>` element of none of them contains "←" nor the text "Scheda ricetta", and the recipe page has no link to `/schedario#pasta-aglio-olio`

