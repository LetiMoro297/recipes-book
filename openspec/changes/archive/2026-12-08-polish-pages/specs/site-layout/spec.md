## ADDED Requirements

### Requirement: Page fills the viewport
The shared layout SHALL NOT leave an empty area under the content of a page. The page SHALL be at least as tall as the viewport, so a short page fills it with the paper background and needs no scrolling, and a long page ends with its content plus a modest bottom padding, with no extra scroll height. This SHALL hold for every page, including the not-found and error pages, and SHALL be done in the shared layout (`src/routes/+layout.svelte` and `src/app.css`), not per page.

#### Scenario: Rule in the shared layout
- **WHEN** the layout and the global stylesheet are read
- **THEN** the page column has a minimum height of the viewport with the content area growing, the bottom padding is a small value, and no page component sets a fixed height or margin to fill the screen

#### Scenario: Short and long pages (manual)
- **WHEN** a short page (`/no-such-page`, an ingredient with few parts) and a long page (a recipe with many steps) are opened at 360 and at 1280 pixels wide
- **THEN** the short page fills the viewport with no scrolling, and the long page ends right after its content, with no large empty area below it; manual step in `README.md`

### Requirement: Back link
The recipe page and the ingredient page SHALL show, as the first element of their content (above the photo), a link back to the home: the arrow "←" (hidden from assistive technology) followed by the text "Torna alla home", defined once in `src/lib/labels.ts`. It SHALL be a plain link to `/` (no JavaScript, no browser history), rendered by one shared component, `src/lib/BackLink.svelte`, used by both pages, in the paper cookbook look (palette colours of `src/app.css` only, system fonts). The home does not show it, and the not-found and error pages keep their own link to the home, unchanged.

#### Scenario: On the two pages
- **WHEN** `GET /ricette/<id>` and `GET /ingredienti/<id>` are requested over HTTP for existing pages
- **THEN** in each HTML the first element of the page content is a link with `href="/"` and the text "Torna alla home", before the photo

#### Scenario: Not elsewhere
- **WHEN** `GET /` is requested over HTTP
- **THEN** the HTML does not contain the text "Torna alla home"

#### Scenario: One definition
- **WHEN** the two pages and `src/lib/labels.ts` are read
- **THEN** the text "Torna alla home" is defined in `src/lib/labels.ts`, not written in either page, and both pages use `BackLink.svelte` instead of writing the link themselves

#### Scenario: Look (manual)
- **WHEN** a recipe page and an ingredient page are opened at 360 and at 1280 pixels wide
- **THEN** the link reads as a link in the cookbook palette, sits at the top of the content column, and clicking it opens the home; manual step in `README.md`
