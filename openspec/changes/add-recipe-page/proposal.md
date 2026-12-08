## Why

The home and the ingredient page link to `/ricette/<id>`, which answers 404: a recipe imported from `content/` cannot be read in the site. This change adds the recipe page, the heart of the app, in the paper cookbook look of ADR 0003, with a servings control that rescales the quantities, and the Italian plural of the units ("1 spicchio", "6 spicchi") that the control needs.

## What Changes

- **Recipe page** at `/ricette/<id>` for every imported recipe, mobile first. From top to bottom:
  - the **photo** (4:3 landscape crop) or a decorative placeholder;
  - the **course** name and a **diet badge** ("Vegana", "Vegetariana"; none for `none`), the page accent following the diet colours as on the ingredient page. The recipe has no diet field: the diet is derived from its ingredients (all vegan → vegan; all vegan or vegetarian → vegetarian; otherwise none);
  - the **title** (the page's `h1`) and the **description**;
  - the **difficulty** as five small icons, as many filled as the level, with accessible text "Difficoltà N su 5";
  - the **times** "Preparazione" and, when the recipe has cooking, "Cottura" ("N min", "H h", "H h M min");
  - the **source** ("Fonte"), when present;
  - the **allergens** (union over the ingredients, Italian names, EU order), hidden when empty;
  - the **ingredients** with a **servings control** "Persone" (− button, numeric field, + button, 1–99) that rescales every quantity live in the browser; without JavaScript the page shows the recipe's own servings and quantities. Each line: ingredient name linked to its page, quantity and unit (plural when the quantity is above 1), note;
  - the **tools** ("Strumenti"), when present, the **steps** ("Procedimento"), numbered, and the **notes** ("Note"), when present, at the bottom.
- An unknown id answers the site's 404 page. The page title is the recipe title.
- **Unit plurals**: an optional Italian `plural` field on the entries of `content/units.yaml`, through the database (`unit.plural`, generated migration), the import validation and the file's header comment. The starter units get their plurals. Recipe files do not change.
- **Shared styles**: the `.sr-only` utility, the diet accent and the badge move from the ingredient page to `src/app.css`, and the photo frame becomes a small shared component, so both pages reuse them.
- `site-layout` and `site-urls` stop saying that the recipe page answers 404; the ingredient page spec drops the same remark; the home e2e test and `README.md` (description, `plural` in the content format, manual visual check of the page and of the servings control) follow.
- No new runtime dependency.

## Capabilities

### New Capabilities

- `recipe-page`: the content, order and behaviour of `/ricette/<id>`: diet derivation, difficulty, times, quantity format and scaling, unit plurals on the page, the servings control.

### Modified Capabilities

- `site-layout`: no page "of the next changes" is left; an unknown recipe is a not-found like any other.
- `site-urls`: the recipe path is served.
- `ingredient-page`: the recipe links are served (the remark about 404 goes).
- `recipe-schema`: the `unit` table has an optional `plural` column.
- `content-files`: a unit entry of `units.yaml` may have a `plural`.
- `content-import`: the import validates and stores the unit `plural`.

## Dependencies

- `add-site-theme` (merged and archived): layout, palette and diet colours, `pageTitle`, `urls.ts`, the photo route, the 404 page.
- `add-ingredient-page` (merged and archived): `src/lib/labels.ts`, `orderAllergens` in `src/lib/ingredient-view.ts`, the diet accent, the placeholder look, the Italian sort, `catalog.ts`.

## Impact

- New: `src/lib/recipe-view.ts`, `src/lib/PhotoFrame.svelte`, `src/routes/ricette/[id]/+page.server.ts` and `+page.svelte`, unit, component and e2e tests, one generated migration in `drizzle/`.
- Modified: `src/lib/server/db/schema.ts`, `src/lib/server/content/` (types, validation, write), `src/lib/server/catalog.ts` (reads one recipe), `src/app.css`, `src/routes/ingredienti/[id]/+page.svelte` (reuses the shared styles and component, same output), `content/units.yaml`, `e2e/home.spec.ts`, `e2e/support.ts`, `README.md`.
- No new runtime dependencies.
- No ADR: what the page shows and how it formats is a presentation decision the specs state; the diet is derived because the recipe has no diet field (a technical consequence of the content format, not a business decision); the look and the diet colours are already ADR 0003.

## Out of scope

- The cookbook page with index tabs that will replace the provisional home.
- Ingredient groups, nutritional values, photo resizing, printing, editing recipes from the site.
- Any other change to the content format or the database schema.
- Keeping the chosen servings between visits or in the URL.
