## Context

- `src/lib/server/catalog.ts` reads the database: `getRecipe(db, id)` returns a recipe with course name, tools, lines, steps, allergens and derived diet; `listRecipes` gives id and title for the home.
- `src/lib/index-key.ts` (`recipe-index-title`) gives `indexKey(title, indexTitle)` and `indexLetter(key)`; the import guarantees every key has a letter `A`–`Z` and that `index_title` is an exact part of the title.
- `src/lib/sort.ts` has `byName` (Italian collator, base sensitivity, id tie-break).
- The recipe page draws the difficulty hats inline; `formatMinutes` (`recipe-view.ts`), `orderAllergens` (`ingredient-view.ts`) and `allergenLabels` (`labels.ts`) format the other card parts.
- `[data-diet]` in `src/app.css` sets `--accent` / `--accent-soft` from the diet colours.
- `BackLink.svelte` is a fixed link to `/` with `homeLinkLabel`; `src/app.css.test.ts` asserts both pages render `<BackLink />`.
- Tests: Vitest unit tests, component tests rendering a page with `svelte/server` (`src/routes/ricette/[id]/page.test.ts`), and Playwright tests at HTTP level only (`e2e/`, no browser). Client behaviour (hash, history, dialog) cannot be tested automatically: manual steps in `README.md`.

## Goals / Non-Goals

**Goals:**
- All filing, sorting, bold-part, ingredient and hash logic in pure functions with unit tests; the components only render.
- The card is one component shown by a single `{#if}`, so `card-extract-animation` can add transitions on it without restructuring.

**Non-Goals:**
- Any transition, animation or scroll effect.
- Pagination or lazy loading: a personal cookbook holds tens to a few hundred recipes.

## Decisions

### One load with every card

`src/routes/schedario/+page.server.ts` loads `listCards(db)`: every recipe as the data its tab and its card need, sorted by index key. The hash never reaches the server, so the server cannot know which card is open. Sending all cards lets the client open any card at once, with no request and no loading state, which also suits the later animation.

`listCards` (in `catalog.ts`) reads the recipe ids and maps each through `getRecipe`, then keeps only the card fields: `id`, `title`, `indexTitle`, `diet`, `photo`, `courseName`, `prepMinutes`, `cookMinutes`, `difficulty`, `tools`, `allergens`, and `ingredients` as `{ id, name }[]` made unique by `cardIngredients`. Description, servings, source, notes, steps and quantities are not sent. Reusing `getRecipe` keeps one definition of how a recipe is read; a few queries per recipe are fine at this size. Alternative: one hand-written query with joins and grouping, which is faster but duplicates `getRecipe`.

Export the card type (`type Card = ReturnType<typeof listCards>[number]`) for the components.

### Pure module `src/lib/card-index.ts`

Shared by server and client, outside `server/`:
- `indexLetters`: the 26 letters `'A'`…`'Z'`.
- `byIndexKey(a, b)`: compares two `{ id, title, indexTitle }` by `indexKey`, through `byName` (`{ id, name: indexKey(…) }`): Italian order, case and accents ignored, id tie-break.
- `fileCards(cards)`: the 26 groups `{ letter, cards }` in letter order, each group the cards whose `indexLetter(indexKey(…))` is that letter, sorted with `byIndexKey`. A card without a letter cannot exist (the import rejects it) and is left out.
- `titleParts(title, indexTitle)`: `{ before, index, after }` split at the **first** occurrence of `indexTitle` in `title`; without `indexTitle` (or if it is not found, which the import prevents), `{ before: '', index: title, after: '' }`.
- `cardIngredients(lines)`: the `{ id, name }` of the lines, each id once, in order of first appearance.
- `openCardId(hash, ids)`: the id named by a hash (`'#torta'` → `'torta'`) when it is in `ids`, else `undefined`. Ids are `a-z0-9-`, so no decoding is needed.

### Open card from the URL hash

The page derives the open card from `page.url.hash` (`$app/state`): `openCardId(page.url.hash, ids)`. SvelteKit updates `page.url` on same-page hash navigation and on Back/Forward, so the hash is the only state: a tab is a plain link to `cardPath(id)`, Back closes, Forward reopens, and opening `/schedario#<id>` directly works after hydration. No element of the page has a recipe id as its `id` attribute, so the browser does not scroll the box when the hash changes (the card title's `id`, used by `aria-labelledby`, is a fixed `card-title`). Alternatives: component state set on click (loses Back/Forward and the direct address); CSS `:target` (not reliably updated by a client router and hard to animate).

Closing on a click outside or on Escape:
- a flag `fromTab` is set when a tab is clicked and cleared when the card closes;
- with `fromTab`: `history.back()`, so the card's history entry goes away exactly as with Back;
- without (direct address or Forward): `goto(cardIndexPath, { replaceState: true, noScroll: true, keepFocus: true })`. The load does not read the URL, so SvelteKit does not run it again.

### The card is a modal `<dialog>`

`src/lib/IndexCard.svelte` renders one card from a `Card` and is placed by the page inside `{#if open}`. The page wraps it in a `<dialog>` opened with `showModal()` when mounted (a Svelte attachment or action), with `aria-labelledby="card-title"`. `showModal` gives the top layer, makes the box inert, keeps focus in the card and maps Escape to the `cancel` event, which the page prevents and turns into the close described above. The `<dialog>` fills the viewport with a transparent or dimmed backdrop and centres the card; a click whose target is the `<dialog>` itself (not the card or its contents) is a click outside. The card is the dialog's child, so a later change can animate it with Svelte transitions without touching the dialog logic.

### Shared pieces with the recipe page

- `src/lib/Difficulty.svelte`: the five hats and the hidden "Difficoltà N su 5", moved out of the recipe page unchanged (markup and style) and used by both the recipe page and the card. The recipe page tests keep passing.
- Times: `formatMinutes`. Allergens: `orderAllergens` + `allergenLabels`. Photo URL: `photoPath('recipes', card)`.
- The card does not reuse `PhotoFrame.svelte`: it has no placeholder and a different frame (taped, medium-small).

### Labels and URLs

- `src/lib/labels.ts`: `cardLinkLabel = 'Scheda ricetta'`, `recipeLinkLabel = 'Vai alla ricetta'`, `cardIndexTitle = 'Schedario'` (next to `homeLinkLabel`).
- `src/lib/urls.ts`: `cardIndexPath = '/schedario'`, `cardPath(id) = \`${cardIndexPath}#${id}\``. The route folder is `src/routes/schedario/`.
- `BackLink.svelte` takes `href` and `label` props; the ingredient page passes `/` and `homeLinkLabel`, the recipe page `cardPath(recipe.id)` and `cardLinkLabel`.

### Look

- Box: the dividers and tabs are a list in the content column. A divider is a card edge with a raised tab showing its letter; each recipe is a card edge with a tab holding its title, coloured with `--accent` / `--accent-soft` through its own `data-diet`. The exact drawing (tab positions, overlaps, shadows) is free, within: readable at 360 px, no horizontal scroll, normal scroll, no motion.
- Markup of the box, for the tests: an `ol` of the 26 letters; each `li` holds the divider (the letter) and, when not empty, an `ol` of tabs, each `li` holding the link `<a href="/schedario#<id>" data-diet="…">before<strong>index</strong>after</a>`.
- Card: border, diet soft background, a subtle paper texture from CSS gradients (e.g. faint ruled lines like an index card) — no `data:` URL, because the origin checks of the e2e tests reject it. Width capped (about 32rem) and `max-height` within the viewport with `overflow: auto`.
- Photo: a 4:3 cropped image (`object-fit: cover`), about 40–50% of the card width, slightly rotated, with one or two translucent "tape" strips drawn with pseudo-elements of its wrapper.

### Tests

- Unit: `src/lib/card-index.test.ts` (all pure functions), `src/lib/urls.test.ts`, `src/lib/server/catalog.test.ts` (`listCards`).
- Component (`svelte/server`): `src/lib/IndexCard.test.ts` (card content scenarios) and `src/routes/schedario/page.test.ts` (dividers, filing, tabs, bold part, `h1`, title).
- HTTP e2e: `e2e/card-index.spec.ts` (route served, empty database, filing from imported content, escaping, nothing from outside, reflects the database); the back link tests in `e2e/recipe-page.spec.ts`; `e2e/site.spec.ts` "Not elsewhere".
- Manual: the hash, history, dialog and look scenarios, in `README.md`.

## Risks / Trade-offs

- [All cards sent in one page] → fine for a personal cookbook; revisit if it grows to thousands of recipes.
- [The open card appears only after hydration on a direct address; without JavaScript no card opens] → accepted: the tabs still work as links and the recipe page stays reachable from the ingredient pages and the home; the card is a client feature.
- [SvelteKit could scroll on hash navigation] → no element carries the recipe id, and the manual step checks the box does not move.
- [`history.back()` when the previous entry is not the box] → only used with `fromTab`, which guarantees the previous entry is `/schedario` of the same page.

## Migration Plan

None: a new route and a link change. Rollback: revert the change.
