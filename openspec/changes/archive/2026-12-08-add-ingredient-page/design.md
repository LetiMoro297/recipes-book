## Context

`add-site-theme` gave the site its look (`src/app.css` tokens, root layout, 404 page), `pageTitle`, the URL functions, the photo route and the Italian sort. The database (`ingredient`, `ingredient_month`, `ingredient_origin`, `ingredient_allergen`, `ingredient_category`, `recipe_ingredient`, `recipe`) holds everything the page shows. This change adds the page and the labels that the recipe page reuses. Motivation: `proposal.md`. Behaviour: `specs/`. The look: ADR 0003.

## Goals / Non-Goals

**Goals:**
- A page that shows the whole ingredient at a glance on a phone.
- Italian labels written once, usable by server and client code, that the recipe page reuses.
- Presentation rules (origin order and limit, allergen order, season cells) in pure functions that unit tests pin.

**Non-Goals:** see "Out of scope" in `proposal.md`.

## Decisions

### D1. Shared labels: `src/lib/labels.ts`

A module with no server imports (it lives in `src/lib/`, as the README convention requires for code shared by server and client). It exports:

- `dietLabel(diet, gender)`: the lowercase masculine or feminine form, `undefined` for `none`. The badge capitalises its first letter at the point of use, so the module keeps one canonical lowercase form that also fits running text on the recipe page ("ricetta vegana").
- `costLabels` (`Record<Cost, string>`), `allergenLabels` (`Record<Allergen, string>`), `monthNames` (12 lowercase names, index 0 is January, addressed by month number 1-12 through a small accessor).
- `countryName(code)` and `countryFlag(code)`.

The tables are typed as `Record` over the code lists of `content-codes.ts`, so adding a code to a list without its Italian text fails `npm run check`; a unit test also compares the keys with the lists, so the guarantee does not rest on the type check alone.

Why `Intl.DisplayNames('it', { type: 'region' })` and not a written list: the requirement is no hand-written country list, and 249 names would be pure data to maintain. Node 26 ships full ICU (the same assumption as `sort.ts`) and every modern browser has `Intl.DisplayNames`, so the module works on both sides. The collator-style instance is created once. With `fallback: 'code'` an unknown region would show its code, never throw. Why the flag is computed: the flag emoji is the pair of regional-indicator symbols for the two letters (code point `0x1F1E6` plus the letter's offset from `A`), so no table. Cost: the flag shows as two letters on systems without flag emoji (Windows); accepted, the app is for the owner's own machine and the country name is always written beside it.

The allergen name for `sulphites` is the label of the EU regulation ("Anidride solforosa e solfiti"), not the shortened "Solfiti", because the page is the place where allergens are read.

### D2. Page logic as pure functions: `src/lib/ingredient-view.ts`

The rules that decide what is shown are not left inside the Svelte markup, so unit tests cover them without rendering:

- `visibleOrigin(codes)` returns the codes to show and whether "e altri" follows: `IT` first when present, the others in written order, at most 3, `more` true when more than 3 countries are written.
- `seasonCells(months)` returns the 12 cells (month number, initial, full name, in season or not); the initial is the first letter of the name, uppercased. No months → the page shows "Tutto l'anno" and does not call it.
- `costLevel(cost)` returns 1, 2 or 3 (the position in `costs` plus one).
- `orderAllergens(list)` sorts allergens by their position in `allergens` of `content-codes.ts`.

The accessible text of a season cell ("giugno (di stagione)") is built in the page from the cell: visible initial plus visually hidden full text (or `aria-label`), so a screen reader hears the month and whether it is in season, and the colour is not the only signal. The cost signs are `aria-hidden` with the label text visually hidden beside them.

### D3. Data: `getIngredient(db, id)` in `src/lib/server/catalog.ts`

`catalog.ts` is the module that already reads the content for the pages; it takes the database as a parameter and is tested on a temporary migrated database. `getIngredient(db, id)` returns `undefined` for an unknown id, otherwise the ingredient row with:

- `categoryName`, by joining `ingredient_category`;
- `months` ascending, `origin` as the codes ordered by `position`, `allergens` as the stored codes;
- `recipes`: the recipes with at least one `recipe_ingredient` row for the ingredient, **distinct** by recipe (a recipe with the ingredient on several lines is one entry), as `{ id, title }`, sorted in JavaScript with `byName` from `sort.ts` (the Italian order; SQLite has no Italian collation, see `add-site-theme` D3).

The photo URL is not computed here: the page calls `photoPath('ingredients', ingredient)`.

Sorting and limiting (origin, allergens) stay out of this function: it returns the data as stored, and `ingredient-view.ts` decides the presentation. The query is five small reads on a primary key; no optimisation is needed.

### D4. Route and page

- `src/routes/ingredienti/[id]/+page.server.ts`: `load` calls `getIngredient(getDb(), params.id)` and throws `error(404)` when it returns `undefined`, so the site's own `+error.svelte` answers with the header and the not-found text. No `prerender`, no caching: a re-import is visible at once. No param matcher is needed: an id that does not exist, in any form, is a 404 by the lookup.
- `src/routes/ingredienti/[id]/+page.svelte`: renders the parts in the order of the spec inside one `<article data-diet={diet}>`; the title is `pageTitle(name)` in `<svelte:head>`. Styles are scoped to the component and use only the custom properties of `src/app.css`.
- The home keeps its `eslint-disable` comments on the links (no base path, so `resolve()` is not wanted); the page uses `recipePath` for its recipe links under the same rule and comment.

### D5. Diet colours and the accent

The root `<article>` carries `data-diet`; the component styles select on it (`[data-diet='vegan']` and so on) to set two local custom properties (`--accent`, `--accent-soft`) from `--diet-<code>` and `--diet-<code>-soft`, and every accented part (badge background and text, a top rule or left border of the article) reads those two. One place maps diet to colour, and `none` gets the terracotta accent with no badge text. The attribute also makes the diet checkable over HTTP.

### D6. Photo and placeholder

A `div` with `aspect-ratio: 1 / 1` holds either the `<img src=… alt=name>` with `width: 100%; height: 100%; object-fit: cover`, or the placeholder: an inline SVG (a simple leaf or plate in the palette colours, `aria-hidden`) on a soft paper tone. No external resource. The image is the photo route's URL, so the page needs no knowledge of file names (`site-photos`).

### D7. Season strip

A 12-column grid in an ordered list (`<ol>`), one `<li>` per month, equal widths so it fits 360 px without scrolling (about 25 px per cell; the initial is small but the font stays at least 0.875rem). In-season cells use the strong accent colour or the soft diet colour with a stronger weight; the others a faint line colour. Highlighting uses the diet accent, so the strip also reads with the diet colours; contrast of the highlighted initial on its background must stay readable.

### D8. Tests and where each scenario is checked

- **Unit**: `labels.test.ts` (every code has a text, diet forms, texts, 249 country names, flags), `ingredient-view.test.ts` (origin scenarios, season cells for `[6,7,8]` and `[12,1]`, cost levels, allergen order), `catalog.test.ts` extended (`getIngredient`: category name, months, origin order, allergens, recipes distinct and sorted, unknown id, ingredient without recipes).
- **Component test** with `render` from `svelte/server` (the pattern of `error-page.test.ts`): the page with hand-made `data` for the markup scenarios: photo and placeholder, badge per diet and `data-diet`, description present or absent, cost texts and emphasised signs, season texts, origin and "e altri", allergens, `<details>` closed with the summary and the empty text, escaping.
- **E2E** (Playwright over HTTP, no browser): a new `e2e/ingredient-page.spec.ts` against a server the test spawns on fixture content, a temporary photos folder and database, like `e2e/site.spec.ts`: 200 and title, 404 for an unknown id, photo and placeholder, full page order, recipes listed once and in order, re-import without restart, nothing from another origin, and a home link followed. The helpers that write a fixture content folder and spawn the server move from `site.spec.ts` to `e2e/support.ts` (with the ingredient and recipe builders accepting optional fields) so both files share them; `site.spec.ts` keeps its tests unchanged. `e2e/home.spec.ts` keeps the shared server on port 4179, whose content is the human's own, so it checks only that `/ricette/…` is still a 404 and does not depend on content. The ingredient page scenarios need chosen content, hence the spawned server.
- **Manual** (README): the look of the page, in a browser: photo crop, diet colours, cost dimming, season strip at 360 px, `<details>` behaviour, placeholder.

### D9. Documentation

README: "Description" says the ingredient page exists (the recipe page still comes later) and where the labels live; "Manual steps" gets "Ingredient page" with the checks of the manual scenarios. The `site-layout` and `site-urls` deltas change the statements that the ingredient page is a 404.

## Risks / Trade-offs

- [`Intl.DisplayNames` names depend on the ICU data of the runtime] → Node 26 and current browsers ship Italian names; the unit test pins `IT`, `FR`, `US` and `GB` and checks all 249 codes give a name.
- [Flag emoji do not render on every system] → the country name always accompanies the flag.
- [The season strip is tight at 360 px] → equal-width grid of 12 cells, no horizontal scrolling, checked by hand at 360 px.
- [The recipe links answer 404 until `add-recipe-page`] → accepted by the agreed scope; the next change fills them in.
