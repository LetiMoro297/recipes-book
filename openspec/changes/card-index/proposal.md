## Why

The cookbook should feel like a paper recipe box: recipes filed A–Z behind letter dividers, each one an index card that can be pulled out and read at a glance. `recipe-index-title` gave every recipe an index key and letter; this change builds the box on top of them.

## What Changes

- New page `/schedario`: a box of index cards seen from above, A at the top and Z at the bottom, with normal vertical scroll and no scroll effects.
  - A divider card for every letter A–Z, all 26, even when no recipe is filed under it. There is no other divider.
  - Every recipe is filed under its index letter, sorted by index key (Italian order, case and accents ignored, id as tie-break).
  - Every recipe has a tab with its full title, with the index part in bold ("Pasta **aglio e olio**"; the whole title in bold without `index_title`), coloured by the recipe diet.
  - `<title>` "Schedario – Ricettario collaborativo", with a visually hidden `h1` "Schedario". No back link.
- The index card: clicking a tab pulls the card out over the box at `/schedario#<id>`. Back, a click outside or Escape close it. Opening `/schedario#<id>` directly shows that card open. An unknown id shows the box with no card. There is no animation (a later change adds it).
  - The card has a paper look (border, texture) and a background coloured by the recipe diet.
  - Its content, from the top: title; the dish photo, medium-small and taped on (only when the recipe has one); the ingredient names (each once, no quantities), linking to the ingredient pages; prep time, cook time, tools, difficulty, course, allergens (the labels, formats and difficulty icons of the recipe page); and at the bottom "Vai alla ricetta →", which links to `/ricette/<id>`.
  - Not on the card: servings, source, description, steps, notes.
- Recipe page: the back link becomes "← Scheda ricetta", linking to `/schedario#<id>`. The ingredient page keeps "← Torna alla home".
- ADR 0003 updated with the definitive decisions: the box of index cards with A–Z dividers, the index title rule, cards coloured by diet, the embroidered title (delivered by `card-box-home`), no motion under `prefers-reduced-motion`.
- `README.md`: the description and the new manual steps for the card index and the card.

Out of scope: any animation (`card-extract-animation`); the new home with the box and the embroidered title (`card-box-home`); the side drawer and the `/ingredienti` list (`side-drawer`); a dedicated phone design (the page only has to work and stay readable at 360 px); browser e2e tests (a roadmap idea); any change to the provisional home, which does not link to `/schedario` yet.

## Dependencies

`recipe-index-title` (integrated): the `index_title` column and `src/lib/index-key.ts`. `card-box-home`, `card-extract-animation` and `side-drawer` depend on this change.

## Capabilities

### New Capabilities

- `card-index`: the `/schedario` page (dividers, filing and order of the recipes, tabs) and the index card opened over it (opening and closing, content, look).

### Modified Capabilities

- `site-urls`: new paths `/schedario` and `/schedario#<id>`, built by the shared URL functions.
- `site-layout`: the back link of the recipe page becomes "← Scheda ricetta" to the recipe's card; the ingredient page keeps the link to the home.

## Impact

- New: `src/routes/schedario/` (`+page.server.ts`, `+page.svelte`, component test), `src/lib/card-index.ts` and its test, `src/lib/IndexCard.svelte` and its component test, `src/lib/Difficulty.svelte` (the difficulty icons, moved out of the recipe page), `e2e/card-index.spec.ts`.
- Changed: `src/lib/server/catalog.ts` (+ test), `src/lib/urls.ts` (+ test), `src/lib/labels.ts`, `src/lib/BackLink.svelte`, the recipe and ingredient pages and their tests, `src/app.css.test.ts`, `e2e/recipe-page.spec.ts`, `e2e/ingredient-page.spec.ts`, `README.md`, `docs/adr/0003-paper-cookbook-look-and-diet-colours.md` (updated in the plan commit).
- No new dependency, no schema change.
