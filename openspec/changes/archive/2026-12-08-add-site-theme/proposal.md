## Why

The app shows only the heading "Recipes Book". The imported content (recipes and ingredients) is not visible anywhere. This change starts the visible site: the look of a paper cookbook, a header, a provisional home that lists the content, the URL scheme and the photo serving. The recipe page and the ingredient page (next changes) build on them. The reasons for the look and the diet colours are recorded in ADR 0003.

## What Changes

- **Look**: a paper cookbook (cream background, warm brown text, warm pastel colours, serif headings, a light vintage touch), mobile first, with system fonts only and no external resource, so the PWA works offline. Diet colours defined once as shared CSS properties: vegan green, vegetarian lighter green and warm yellow, none terracotta.
- **Site header** on every page: the site name "Ricettario collaborativo", linking to the home. The UI is Italian: `<html lang="it">`; the page title and the PWA manifest name follow the new site name (the placeholder "Recipes Book" goes away).
- **Provisional home** (`/`): two sections, "Ricette" and "Ingredienti", each listing the items of the database in alphabetical order (Italian collation, case-insensitive) as links, with a short Italian message when a section is empty.
- **URL scheme**: `/ricette/<id>` and `/ingredienti/<id>`, built in one shared place. The pages themselves do not exist yet (404 until the next changes).
- **Photos served by the app**: a route that serves the photo of a recipe or an ingredient from `PHOTOS_PATH` with the right content type, safe against path traversal, 404 when there is none; a shared helper that gives the photo URL of a recipe or an ingredient, or nothing.
- **Not-found and error page** in the same style, in Italian.
- `README.md` documents what the site shows and the manual visual checks. ADR 0003 records the look decisions.
- No new runtime dependency.

## Capabilities

### New Capabilities

- `site-layout`: the look (palette, fonts, diet colours, mobile first, offline-safe), the header, the Italian language and site name, the not-found and error page.
- `home-page`: the provisional home listing recipes and ingredients.
- `site-urls`: the URL scheme of the site and its single place of definition.
- `site-photos`: serving the photos and the shared way to get a photo URL.

### Modified Capabilities

- `app-runtime`: the server serves the site home page titled "Ricettario collaborativo" instead of a placeholder titled "Recipes Book".

## Impact

- New: `src/app.css`, `src/routes/+layout.svelte`, `src/routes/+error.svelte`, `src/routes/foto/…`, `src/lib/site.ts`, `src/lib/urls.ts`, `src/lib/sort.ts`, `src/lib/server/catalog.ts`, `src/lib/server/photos.ts`, `src/params.ts`, unit and e2e tests, `docs/adr/0003-*.md`.
- Modified: `src/app.html` (`lang`, `theme-color`), `src/routes/+page.svelte`, `static/manifest.webmanifest` (name, short name, colors), `e2e/home.spec.ts` (title), `README.md` (title, site, manual steps).
- No new runtime dependencies.
- Dependencies on other changes: none.

## Out of scope

- The recipe page and the ingredient page (`add-recipe-page`, `add-ingredient-page`), servings scaling, unit plurals.
- The cookbook page with cards and index tabs that will replace the provisional home.
- Photo resizing or any image processing, new icons, translations to English.
- Any use of the diet colours on screen: they are only defined here (the next changes use them).
- Offline caching by the service worker (it stays a stub); this change only guarantees that the pages need nothing from outside the app.
