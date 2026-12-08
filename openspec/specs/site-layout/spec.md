# site-layout Specification

## Purpose
Defines the shared look of the site (a paper cookbook, diet colours, mobile first, no outside resources), its Italian header and identity, page titles and the not-found and error page.
## Requirements

### Requirement: Paper cookbook look
Every page SHALL have the look of a paper cookbook: a cream/ivory background, warm brown text, warm pastel colours, serif headings and a light vintage touch. The colours SHALL be defined once, as CSS custom properties in one global stylesheet (`src/app.css`), and the pages SHALL use them instead of repeating values. The body text and its background SHALL have a contrast ratio of at least 4.5:1.

#### Scenario: Palette defined once
- **WHEN** the global stylesheet is read
- **THEN** it defines custom properties for the page background (`--color-paper`) and the text (`--color-ink`), the contrast ratio between the two is at least 4.5:1, and the headings use a serif font stack

#### Scenario: Look on a page (manual)
- **WHEN** `/` is opened in a browser on the production build
- **THEN** the page has a cream background, warm brown text and serif headings, as described above; manual step in `README.md`

### Requirement: Diet colours
The global stylesheet SHALL define the diet colours once, for reuse by every page that shows a diet. For each diet code (`vegan`, `vegetarian`, `none`) it SHALL define a strong colour `--diet-<code>` (text, borders) and a soft colour `--diet-<code>-soft` (backgrounds): vegan is green; vegetarian is a lighter green (strong) with a warm yellow (soft); none is terracotta (a warm red/orange).

#### Scenario: Three diets defined
- **WHEN** the global stylesheet is read
- **THEN** it defines `--diet-vegan`, `--diet-vegan-soft`, `--diet-vegetarian`, `--diet-vegetarian-soft`, `--diet-none` and `--diet-none-soft`, and the list of the three diet codes is the one of `src/lib/content-codes.ts`

#### Scenario: Colours distinguishable (manual)
- **WHEN** the six values are looked at in DevTools (`:root` computed styles) or applied to swatches
- **THEN** vegan reads as green, vegetarian as lighter green with warm yellow, none as red/orange, and the three diets are told apart at a glance; manual step in `README.md`

### Requirement: Mobile first, no outside resources
The pages SHALL be readable on a phone in portrait and scale up to a desktop: the layout is written for a narrow screen first and the content column has a maximum width on wide screens. The pages SHALL use system font stacks only and SHALL NOT load any resource from another origin (font, stylesheet, script, image, frame), so the app works offline as a PWA.

#### Scenario: Viewport declared
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML has `<meta name="viewport" content="width=device-width, initial-scale=1">`

#### Scenario: Nothing from outside
- **WHEN** `GET /` is requested over HTTP and every stylesheet and script it links is requested
- **THEN** every `href`, `src` and CSS `url(...)` or `@import` reference found in the HTML and in the stylesheets is relative or on the same origin, and no `@font-face` is declared

#### Scenario: Phone and desktop (manual)
- **WHEN** `/` is opened with a viewport 360 pixels wide, then 1280 pixels wide
- **THEN** at 360 pixels the text is readable without zooming and there is no horizontal scrolling; at 1280 pixels the content stays in a centred column of limited width; manual step in `README.md`

### Requirement: Site header and identity
Every page, including the not-found and error pages, SHALL show a header with the site name "Ricettario collaborativo" as a link to `/`. The interface text SHALL be Italian and the HTML `lang` attribute SHALL be `it`. The site name SHALL be defined in one place for the code (`src/lib/site.ts`). The PWA manifest `name` SHALL be "Ricettario collaborativo", its `short_name` "Ricettario", and its `theme_color` and `background_color` and the `theme-color` meta tag SHALL match the palette (the same `theme_color` in both). The icons do not change.

#### Scenario: Header on the home
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML has `<html lang="it">` and a header containing a link to `/` whose text is "Ricettario collaborativo"

#### Scenario: Header on the error page
- **WHEN** an unknown path is requested over HTTP
- **THEN** the answer is HTTP 404 and its HTML contains the same header link

#### Scenario: Manifest identity
- **WHEN** `/manifest.webmanifest` is requested over HTTP
- **THEN** its `name` is "Ricettario collaborativo", its `short_name` is "Ricettario", and its `theme_color` is the content of the `theme-color` meta tag of `GET /`

### Requirement: Page titles
Every page SHALL have a `<title>`. The home page's title is the site name; the title of any other page is "<page title> – Ricettario collaborativo" (en dash).

#### Scenario: Home title
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML `<title>` is "Ricettario collaborativo"

#### Scenario: Not-found title
- **WHEN** an unknown path is requested over HTTP
- **THEN** the HTML `<title>` is "Pagina non trovata – Ricettario collaborativo"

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
