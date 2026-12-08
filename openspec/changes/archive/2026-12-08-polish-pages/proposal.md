## Why

Three small visual flaws found while looking at the site: an ingredient available all year shows plain text instead of the season strip, every page leaves an empty area under its content, and the recipe and ingredient pages have no way back to the home.

## What Changes

- Ingredient page: an ingredient with no months shows the 12-month strip fully highlighted, like any other seasonal ingredient; the text "Tutto l'anno" is removed.
- Shared layout: the page no longer leaves a large empty area under the content; short pages fill the viewport and the content sits at the top, with no extra scrolling.
- Recipe and ingredient pages: a "← Torna alla home" link at the top, a plain link to `/`, from one shared component and one shared label.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `ingredient-page`: season requirement (all year = full strip) and page order (back link first).
- `recipe-page`: page order (back link first).
- `site-layout`: new requirements for the page filling the viewport and for the back link.

## Impact

`src/routes/+layout.svelte` and/or `src/app.css`, `src/routes/ingredienti/[id]/+page.svelte`, `src/routes/ricette/[id]/+page.svelte`, `src/lib/ingredient-view.ts`, `src/lib/labels.ts`, a new `src/lib/BackLink.svelte`, their unit and e2e tests, and the manual checks in `README.md`. No data, schema or dependency change.

## Dependencies

None (`add-site-theme`, `add-ingredient-page` and `add-recipe-page` are already merged).

## Out of Scope

The cookbook page, separate list pages, animations, the home page and the not-found page (no back link there), any other page or content change.
