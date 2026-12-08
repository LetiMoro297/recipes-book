## Context

The app has one placeholder page. `recipe-schema` and `content-import` fill the database from the YAML files and store, in `recipe.photo` and `ingredient.photo`, the name of the photo file found in `PHOTOS_PATH/recipes/` or `PHOTOS_PATH/ingredients/` (or null). This change adds the look, the shared pieces and the provisional home; the recipe page and the ingredient page (next changes) reuse the look, the URL functions and the photo route. Motivation: `proposal.md` and ADR 0003. Behaviour: `specs/`.

Existing pieces used: `getDb()` (`src/lib/server/db/index.ts`), `defaultPhotosPath()` (`src/lib/server/content/paths.ts`), the schema, `diets` in `src/lib/content-codes.ts`, the e2e pattern of `e2e/server.spec.ts` (spawning `npm start` with a throw-away database and content/photos folders).

## Goals / Non-Goals

**Goals:**
- One look, defined in one place, that the next pages only reuse.
- URLs and photo URLs built by shared functions, so no page hand-writes them.
- A photo route that cannot serve anything but the photos of the database.

**Non-Goals:** see "Out of scope" in `proposal.md`.

## Decisions

### D1. Plain CSS, no UI library, no web fonts

One global stylesheet `src/app.css`, imported by the root layout, holds the design tokens as CSS custom properties on `:root` and the base styles (body, headings, links, the page column). Components may add scoped `<style>` for their own layout. Tokens (names are the contract, values are the Generator's choice within the spec):

| Token | Use |
|---|---|
| `--color-paper`, `--color-ink` | page background and body text (contrast ≥ 4.5:1) |
| `--color-accent`, `--color-line` | links and headings accents, borders and rules (warm brown / terracotta) |
| `--font-serif`, `--font-body` | headings: a serif system stack (e.g. Iowan Old Style, Palatino, Georgia, serif); body: a readable system stack |
| `--diet-vegan`, `--diet-vegan-soft`, `--diet-vegetarian`, `--diet-vegetarian-soft`, `--diet-none`, `--diet-none-soft` | the diet colours (strong: text and borders; soft: backgrounds) |

Why plain CSS: the site is a handful of pages; a UI library or Tailwind is a new dependency for no gain, and the look is custom. Why system fonts: the app must work offline and without any request to another origin (ADR 0003); the cost is that the serif face varies by device. The layout is mobile first: the base rules target a narrow screen, `min-width` media queries (or a `max-width` on the content column) adapt wider ones; sizes in `rem`, the base font size is not below 16px. A light vintage touch is done with colours, rules and spacing only (no image, so nothing is downloaded).

### D2. Root layout, error page, title convention

- `src/routes/+layout.svelte`: imports `app.css`, renders the header (`<header>` with the site name as a link to `/`, from `siteName` in `src/lib/site.ts`) and `<main>` with the page. `siteName` is also what pages use to build their titles.
- Titles: the home sets `<title>` to `siteName`; any other page sets `"<page title> – " + siteName` in `<svelte:head>` (a tiny `pageTitle(title)` helper in `src/lib/site.ts`, so the format lives once).
- `src/routes/+error.svelte`: inside the layout, so it has the header and the style. Status 404 shows "Pagina non trovata" with a link to the home; any other status shows "Qualcosa è andato storto." and the status. It shows no `error.message` (SvelteKit already hides internal messages of unexpected errors; the page does not rely on it).
- `src/error.html`: SvelteKit's static fallback, used only when the layout itself cannot render (an error in the root layout or in a hook). Italian, a link to the home, a few inline styles with the palette values, no external resource. It cannot use the stylesheet, so it only approximates the look.
- `src/app.html`: `lang="it"`, `theme-color` equal to the manifest `theme_color`. `static/manifest.webmanifest`: new `name`, `short_name`, `theme_color` and `background_color` (cream). The icons are unchanged (green); redrawing them is out of scope.

### D3. Home data and sorting

- `src/lib/server/catalog.ts`: `listRecipes(db)` returns `{ id, title }[]` and `listIngredients(db)` returns `{ id, name }[]` of the whole table, sorted. It takes the database as a parameter (like the other server modules) so it is tested on a temporary migrated database; the load function passes `getDb()`.
- Sorting is done in JavaScript, not SQL: SQLite has no Italian collation (`order by lower()` folds ASCII only). `src/lib/sort.ts` exports a comparison built on `Intl.Collator('it', { sensitivity: 'base' })` (case- and accent-insensitive at the primary level, so `à` sorts with `a`), with the id as the tie-breaker so the order is total and stable. Node ships full ICU, so the `it` locale is available; a unit test pins the expected order.
- `src/routes/+page.server.ts` loads both lists on every request (no `prerender`, no caching), so a re-import is visible without a restart. `+page.svelte` renders the two sections with links from `recipePath` and `ingredientPath`. The home is deliberately minimal; the cookbook page replaces it later.

### D4. URLs: one module for server and client

`src/lib/urls.ts` (pure, no server imports): `recipePath(id)`, `ingredientPath(id)`, `photoPath(section, item)` where `section` is `'recipes' | 'ingredients'`, the same words as the content folders and the database tables. The Italian URL words (`ricette`, `ingredienti`, `foto`) are defined once there, in a `sections` map from the English section to its Italian path word, which the photo route's param matcher reuses. Ids contain only `a-z`, `0-9` and `-` (checked by the import), so the functions do not escape them; a comment says why. Why `photoPath` takes the row and not a file name: the URL is by id, so a page needs no knowledge of file names or extensions, and "no photo" is handled in one place.

### D5. Photo route: by id through the database

The route is `src/routes/foto/[section=section]/[id]/+server.ts` (`GET`), with the matcher `section` in `src/params.ts` (SvelteKit 3: one file exporting `params` from `defineParams`) accepting only `ricette` and `ingredienti` (anything else is a 404 by routing). The logic is in `src/lib/server/photos.ts`: `readPhoto(db, photosPath, section, id)` returns `{ bytes, contentType } | undefined`; the route calls it with `getDb()` and `defaultPhotosPath()` and answers 404 on `undefined`.

Why the URL carries the id and not the file name: the browser never chooses a path. The id must match `^[a-z0-9-]+$` and exist in the database; the file name comes from the `photo` column, which the import fills only with names of files found directly in the folder. Even so the reader does not trust it: it requires the stored name to be a plain file name (equal to its own `basename`, not `.`/`..`) and, after resolving, the path to be inside `<photos>/<section folder>/` (a check on the resolved path, not on strings). So a hand-edited database or a crafted URL cannot reach another file. Encoded slashes in the URL (`%2F`) do not reach the handler as a single `id` that matches the format; they fail the id check or the routing, and in every case answer 404.

Content type: a fixed map from the lower-cased extension to the MIME type (`.jpg`, `.jpeg`, `.png`, `.webp`, the extensions the import accepts); an unknown extension is a 404 (cannot happen after an import). Sending: the file is read whole (`readFile`) and returned as a `Response` with `Content-Type`, `Content-Length`, `Cache-Control: no-cache` and `X-Content-Type-Options: nosniff`. Photos are single-user phone/camera pictures of some hundreds of kilobytes, and resizing is out of scope, so streaming, ranges and ETags are not worth the code; `no-cache` is used because the same name can hold a new picture after a re-import.

`PHOTOS_PATH` is read on every request (like `defaultDatabasePath`), so tests can point a spawned server at a temporary folder.

### D6. Tests and where each scenario is checked

- **Unit** (`*.test.ts`, vitest): `urls`, `sort`, `catalog` (temporary migrated database), `photos` (temporary folders and database: content types, missing file, no photo, traversal in the stored name), the CSS tokens (`app.css` read as text: variable names present, contrast of `--color-ink` on `--color-paper` computed from their hex values, `--diet-*` for exactly the codes of `diets`), the error page (rendered with Svelte's `render` from `svelte/server` for 404 and 500, no browser needed).
- **E2E** (Playwright over HTTP, no browser): extend `e2e/home.spec.ts` (title, `lang`, header, 404 page, viewport meta, the pages of the next changes answering 404, no outside origin in the HTML and in every linked stylesheet) and `e2e/pwa.spec.ts` (manifest name and short name, `theme_color` equal to the meta tag). The scenarios that need chosen content and photos (home lists and order, empty home, escaping, photo route, traversal, re-import without restart) run against a server spawned by the test with a fixture content folder, `PHOTOS_PATH` and `DATABASE_PATH` in a temporary folder, as `e2e/server.spec.ts` does; the helper that starts the server moves to a shared file in `e2e/` instead of being copied. The shared server on port 4179 uses the repository's own `content/`, which the human edits, so no test depends on its content.
- **Manual** (README): everything about how it looks, in a browser. There is no automated visual test (browser tests are a roadmap idea).

### D7. Documentation

README: the title becomes "Ricettario collaborativo" (the repository and package keep their name); "Description" says what the site shows; the "Content" section says photos are served at `/foto/…` and that the site shows what the last import wrote; "Manual steps" gets "Look and layout" (palette and fonts, 360 and 1280 px widths, the diet colours, header link, 404 page, offline: with the network disconnected in DevTools the home loads from the server only, and no request goes to another origin in the Network tab) and "Photos" (put a photo, import, open `/foto/ricette/<id>`). `project.test.ts` keeps requiring the existing README headings; none is removed.

## Risks / Trade-offs

- [The Italian collation depends on the ICU data of the Node build] → Node 26 ships full ICU; a unit test fails if the order is wrong.
- [System serif fonts differ between devices] → accepted (ADR 0003); the stack lists several common faces and ends with `serif`.
- [Photos read whole into memory] → fine for single-user photos; revisit with resizing.
- [`site-layout` scenario "Pages of the next changes" stops being true when those pages land] → each of those changes modifies it in its own delta.
