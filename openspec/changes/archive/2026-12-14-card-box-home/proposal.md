## Why

The home is still the provisional list of recipes and ingredients. The cookbook should open like a paper recipe box: an embroidered title and a vintage box that, when clicked, opens and leads into the card index `/schedario` built by `card-index`.

## What Changes

- New home `/`:
  - At the top, the title "Ricettario collaborativo" as the page's only `h1`, vintage, in pastel thread colours, embroidered: a system font with a stitch effect drawn in inline SVG/CSS (no font file, nothing from outside, ADR 0003).
  - Below, a vintage recipe box drawn in inline SVG/CSS, about 24rem wide and centred on a desktop, shrinking to the screen at 360 px. It has no visible text. It is one link to `/schedario` named "Apri lo schedario" for assistive technology, reachable by keyboard, and it works without JavaScript.
  - A click (or Enter) opens the lid (about 0.5 s), then zooms into a top view of the open box (about 0.7 s), then lands on `/schedario`, which appears with no animation of its own. A second click during the animation does nothing. A click with a modifier key or the middle button opens `/schedario` the browser's way, with no animation. Back from `/schedario` shows the home with the box closed.
  - Under `prefers-reduced-motion: reduce` nothing moves: the click goes straight to `/schedario`.
  - Nothing else on the home moves.
- The home's header keeps its bar (where `side-drawer` puts the ☰) but drops the site-name link, because the embroidered title is the name. Every other page keeps the header link.
- **BREAKING** (for the site's own pages): the provisional home's recipe and ingredient lists go, with the `home-page` spec, its code (`src/routes/+page.server.ts`, `listRecipes`) and its tests.
- `README.md`: the description of the home and the manual steps for the title, the box, the animation, reduced motion, keyboard and no JavaScript.

Out of scope:
- the ingredient list at `/ingredienti`, the ☰ drawer, the ingredient page's back link (`side-drawer`). `listIngredients` and `byName` stay for `side-drawer`.
- any animation on `/schedario` itself, including the card pulled out of the box (`card-extract-animation`).
- the content of the space above the box beyond the title (a later change).
- a dedicated phone design: the home only has to work and stay readable at 360 px.
- browser e2e tests (a roadmap idea): the animation and the look are manual steps.
- any ADR change: ADR 0003 already records the embroidered title and the reduced-motion rule.

## Dependencies

`card-index` (integrated): the `/schedario` page, `cardIndexPath` and the box look the zoom lands on. Runs in parallel with `card-extract-animation` and `side-drawer` (see design.md, "Risks").

## Capabilities

### New Capabilities

- `cookbook-home`: the home `/`: the embroidered title, the recipe box link, its opening animation and the reduced-motion and no-JavaScript behaviour.

### Modified Capabilities

- `home-page`: removed (all requirements): the provisional lists go.
- `site-layout`: the header of the home has no site-name link; the embroidered title is the home's `h1`.
- `site-menu`: on the home the header shows the ☰ button and the drawer with no site-name link; on every other page the menu stays before the centred site-name link (requirement "Menu button and drawer on every page").
- `site-urls`: the scenarios that followed the home's lists now follow the box link, the card index tabs and the links between recipe and ingredient pages.

## Impact

- New: `src/lib/home-box.ts` (+ unit test), `src/routes/page.test.ts` (component test of the home).
- Changed: `src/routes/+page.svelte` (rewritten), `src/routes/+layout.svelte`, `e2e/site-menu.spec.ts`, `src/app.css` (thread colours) and `src/app.css.test.ts`, `src/lib/labels.ts`, `src/lib/server/catalog.ts` (+ test), `e2e/home.spec.ts`, `e2e/site.spec.ts`, `e2e/recipe-page.spec.ts`, `e2e/ingredient-page.spec.ts`, `README.md`.
- Removed: `src/routes/+page.server.ts`, `listRecipes`.
- No new dependency, no schema change.
