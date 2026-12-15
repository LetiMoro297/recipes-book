## REMOVED Requirements

### Requirement: Mobile first, no outside resources
**Reason**: ADR 0003 no longer decides "No outside resources" nor "Phone first, scaling up to desktop".
**Migration**: None; the layout, the viewport meta tag and the stylesheets are unchanged.

## MODIFIED Requirements

### Requirement: Back link
The recipe page and the ingredient page SHALL show, as the first element of their content (above the photo), a back link: the arrow "←" (hidden from assistive technology) followed by a text. On the ingredient page the text is "Ingredienti" and the link goes to the ingredient list, `ingredientsPath` (`/ingredienti`, capability `site-urls`). On the recipe page the text is "Scheda ricetta" and the link goes to the recipe's card in the card index, `cardPath(id)` (`/schedario#<id>`, capability `site-urls`). The texts SHALL be defined once, in `src/lib/labels.ts`. The link SHALL be a plain link (no JavaScript, no browser history), rendered by one shared component, `src/lib/BackLink.svelte`, used by both pages with the target and the text as its inputs, in the paper cookbook look (palette colours of `src/app.css` only). The home, the card index and the ingredient list do not show it, and the not-found and error pages keep their own link to the home, unchanged.

#### Scenario: On the two pages
- **WHEN** `GET /ingredienti/aglio` and `GET /ricette/pasta-aglio-olio` are requested over HTTP for an existing ingredient and recipe
- **THEN** on the ingredient page the first element of the page content is a link with `href="/ingredienti"` showing "←" and the text "Ingredienti", before the photo, and the page does not contain "Torna alla home"; on the recipe page it is a link with `href="/schedario#pasta-aglio-olio"` and the text "Scheda ricetta", before the photo, and the recipe page does not contain "Torna alla home"

#### Scenario: Not elsewhere
- **WHEN** `GET /`, `GET /schedario` and `GET /ingredienti` are requested over HTTP
- **THEN** none of the three HTML contains the back link arrow "←" nor the text "Scheda ricetta"

#### Scenario: One definition
- **WHEN** the two pages and `src/lib/labels.ts` are read
- **THEN** the texts "Ingredienti" and "Scheda ricetta" are defined in `src/lib/labels.ts`, not written in either page, and both pages use `BackLink.svelte` instead of writing the link themselves

#### Scenario: Look (manual)
- **WHEN** a recipe page and an ingredient page are opened at 360 and at 1280 pixels wide
- **THEN** the link reads as a link in the cookbook palette and sits at the top of the content column; on the ingredient page clicking it opens the ingredient list, on the recipe page it opens the card index with that recipe's card open; manual step in `README.md`
