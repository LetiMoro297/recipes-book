## 1. Shared code

- [x] 1.1 `src/lib/site.ts` (`siteName`, `pageTitle(title)`) and `src/lib/urls.ts` (`recipePath`, `ingredientPath`, `photoPath`, the Italian path words); unit tests: scenarios "Paths built", "With a photo", "Without a photo", `pageTitle` format with the en dash
- [x] 1.2 `src/lib/sort.ts` (Italian, case- and accent-insensitive comparison, id tie-breaker); unit tests: scenarios "Case and accents", "Same name differing in case only"
- [x] 1.3 `src/lib/server/catalog.ts` (`listRecipes(db)`, `listIngredients(db)`, sorted); tests on a temporary migrated database: sorted output, empty tables

## 2. Look and layout

- [x] 2.1 `src/app.css` with the tokens of design D1 (paper cookbook palette, serif headings, mobile-first base styles, centred column with a maximum width, the three diet colour pairs); unit test reading the file: scenarios "Palette defined once", "Three diets defined" (names, contrast ≥ 4.5:1 computed from the hex values, codes equal to `diets`), no `@font-face`, no `url(` or `@import` to another origin
- [x] 2.2 `src/routes/+layout.svelte` (header with the site name linking to `/`, `<main>`), `src/app.html` (`lang="it"`, `theme-color`), `static/manifest.webmanifest` (name, short name, colors from the palette)
- [x] 2.3 `src/routes/+error.svelte` (404 "Pagina non trovata" with link to the home; other statuses "Qualcosa è andato storto.", no technical detail) and `src/error.html` (Italian fallback, inline styles, no external resource); component test of the error page for status 404 and 500 (scenario "Unexpected error")

## 3. Home

- [x] 3.1 `src/routes/+page.server.ts` and `src/routes/+page.svelte`: the sections "Ricette" and "Ingredienti" with links from `recipePath` / `ingredientPath`, the empty messages, the page title; remove the old heading

## 4. Photos

- [x] 4.1 `src/lib/server/photos.ts` (`readPhoto`), the param matcher `section` in `src/params.ts` and the route `src/routes/foto/[section=section]/[id]/+server.ts` with the headers of the spec; unit tests of `readPhoto` on temporary folders and database: scenarios "Recipe photo", "Ingredient photo of the same id", "Content types" (including `.JPG`), "No photo", "File removed after the import", "Unknown id", "Path traversal in the stored name"

## 5. End-to-end tests

- [x] 5.1 Move the server-starting helper of `e2e/server.spec.ts` to a shared file in `e2e/` and use it from there (no behaviour change)
- [x] 5.2 Update `e2e/home.spec.ts` and `e2e/pwa.spec.ts` against the shared server: title "Ricettario collaborativo", `lang="it"`, header link, viewport meta, 404 page with title and link to the home, `/ricette/…` and `/ingredienti/…` answering 404, no outside origin in the HTML and in the linked stylesheets, manifest name, short name and `theme_color` equal to the meta tag (scenarios "Header on the home", "Header on the error page", "Home title", "Not-found title", "Unknown path", "Pages of the next changes", "Viewport declared", "Nothing from outside", "Manifest identity", "Build and start")
- [x] 5.3 New e2e file with a spawned server on fixture content and a temporary photos folder: scenarios "Both lists", "Empty sections", "One section empty", "Reflects the database" (run `content:import` against the same database while the server runs), "Names are text", "Home uses them", the photo scenarios over HTTP ("Recipe photo", "Content types", "Other section", "Path traversal in the URL" with a secret file next to the photos folder, "Unknown id")

## 6. Documentation

- [x] 6.1 README: title, description of what the site shows, photos served by the app (`/foto/…`), manual steps "Look and layout" and "Photos" (scenarios marked manual: "Look on a page", "Colours distinguishable", "Phone and desktop"; offline check); `docs/adr/0003-*.md` is already in place
- [x] 6.2 Run all the local checks (`npm run lint`, `format:check`, `check`, `test:unit`) and the e2e files of this change (`npm run test:e2e -- e2e/home.spec.ts e2e/pwa.spec.ts` and the new file); `git status` clean after the build
