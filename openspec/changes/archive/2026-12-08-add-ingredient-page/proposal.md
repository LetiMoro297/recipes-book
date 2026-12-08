## Why

The home links to `/ingredienti/<id>` but the page does not exist: an ingredient imported from `content/` cannot be read in the site. This change adds the ingredient page, in the paper cookbook look of ADR 0003, and the shared Italian labels (diet, cost, allergens, months, countries) that the recipe page (`add-recipe-page`, next change) reuses.

## What Changes

- **Ingredient page** at `/ingredienti/<id>` for every imported ingredient, mobile first. From top to bottom:
  - the **photo** (square crop), or a decorative placeholder drawn in CSS/inline SVG when there is none;
  - the **category** name and a **diet badge** ("Vegano", "Vegetariano"; none for diet `none`), the page accent following the diet colours (all three diets colour-coded);
  - the **name** (the page's `h1`) and the **description** if present;
  - the **cost** as "€", "€€", "€€€" out of three, with accessible text;
  - the **season** as a strip of the 12 months with the season months highlighted, or "Tutto l'anno" without months;
  - the **origin**: Italian country names with flag emoji, Italy first, at most 3 then "e altri"; hidden when there is none;
  - the **allergens**: Italian names in the EU order; hidden when there are none;
  - the **recipes using it**: a collapsed `<details>` "Ricette con questo ingrediente (N)" with a link to each recipe once, alphabetical, or "Nessuna ricetta usa ancora questo ingrediente.".
- An unknown id answers the site's 404 page. The page title is the ingredient name.
- **Shared Italian labels** in one module usable by server and client code (`src/lib/labels.ts`): diet (masculine and feminine forms), cost, the 14 allergens, months, country names (from the ISO codes, no hand-written list) and flags.
- The `site-layout` and `site-urls` specs stop saying that the ingredient page answers 404; the home e2e test and `README.md` (description, manual visual check of the page) follow.
- No new runtime dependency.

## Capabilities

### New Capabilities

- `ingredient-page`: the content, order and behaviour of `/ingredienti/<id>`.
- `site-labels`: the shared Italian labels and the helpers on country codes.

### Modified Capabilities

- `site-layout`: the "Pages of the next changes" scenario only covers the recipe pages; the requirement text no longer lists the ingredient pages as missing.
- `site-urls`: the ingredient path is now served; only the recipe path still answers 404.

## Dependencies

- `add-site-theme` (merged and archived): layout, palette and diet colours, `pageTitle`, `urls.ts` (`ingredientPath`, `recipePath`, `photoPath`), the photo route, the Italian sort, the 404 page.

## Impact

- New: `src/lib/labels.ts`, `src/lib/ingredient-view.ts`, `src/routes/ingredienti/[id]/+page.server.ts` and `+page.svelte`, unit and e2e tests.
- Modified: `src/lib/server/catalog.ts` (reads one ingredient), `e2e/home.spec.ts`, `e2e/support.ts` and `e2e/site.spec.ts` (the helper that serves fixture content moves to the shared file), `README.md`.
- No new runtime dependencies.
- No ADR: the choices (what the page shows, Italy first, three countries) are presentation decisions the code states; the diet colours and the look are already ADR 0003.

## Out of scope

- The recipe page, unit plurals, servings scaling.
- The cookbook page with index tabs that will replace the provisional home.
- Photo resizing, nutritional values, any change to the content format or the database schema.
- Offline caching by the service worker.
