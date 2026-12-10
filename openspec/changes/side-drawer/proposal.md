## Why

The site has no navigation besides the header link to the home: the card index `/schedario` and the ingredients are reached only through the provisional home, which `card-box-home` replaces. A menu on every page gives one stable way to reach the recipes and the ingredients.

## What Changes

- A side menu (drawer) on every page, error pages included:
  - opened by a ☰ button at the top left of the header (accessible name "Menu", expanded state exposed); the site name stays centred;
  - slides in from the left (about 200 ms) over the page, which is lightly dimmed; under `prefers-reduced-motion` it appears and disappears with no movement (ADR 0003);
  - holds, from the top, a ✕ button "Chiudi il menu" and two entries: "Ricette" → `/schedario`, "Ingredienti" → `/ingredienti`; the entry of the current page is marked (`aria-current="page"`) and shown differently;
  - closes with ✕, ☰, Escape, a click outside, and when an entry is chosen; focus moves into it on opening and back to ☰ on closing;
  - works without JavaScript: opening, the two links and closing need no script.
- New page `/ingredienti`: every ingredient in Italian alphabetical order, each a link to its page. `<title>` "Ingredienti – Ricettario collaborativo", visible `h1` "Ingredienti", "Nessun ingrediente." when there is none, no back link.
- The ingredient page's back link becomes "← Ingredienti", linking to `/ingredienti` (was "← Torna alla home" → `/`).
- `README.md`: description and manual steps (drawer, `/ingredienti`, back link).

Out of scope: the home page (`/`) and the `home-page` spec, left as they are (`card-box-home` replaces them); any animation of the card index (`card-extract-animation`); a dedicated phone design (the drawer and `/ingredienti` only have to work and stay readable at 360 px); browser e2e tests (a roadmap idea); the not-found and error pages' own "Torna alla home" link, unchanged.

## Dependencies

`card-index` (integrated): `/schedario`, `cardIndexPath`, `BackLink.svelte` with `href` and `label`. Runs in parallel with `card-box-home` and `card-extract-animation`; see "Impact" for the overlaps.

## Capabilities

### New Capabilities

- `site-menu`: the ☰ button and the side drawer on every page (entries, current page, opening and closing, keyboard and focus, motion, no-JavaScript behaviour).
- `ingredient-list`: the `/ingredienti` page listing every ingredient alphabetically.

### Modified Capabilities

- `site-urls`: new path `/ingredienti`, built by a shared constant (added as its own requirement, so the parallel `card-box-home` can change the URL scheme requirement without conflicting).
- `site-layout`: the ingredient page's back link becomes "← Ingredienti" to `/ingredienti`; the "Not elsewhere" check now includes `/ingredienti`.

## Impact

- New: `src/lib/SiteMenu.svelte` and its component test, `src/lib/site-menu.ts` and its unit test, `src/routes/ingredienti/+page.server.ts`, `+page.svelte` and `page.test.ts`, `e2e/site-menu.spec.ts`, `e2e/ingredient-list.spec.ts`.
- Changed: `src/routes/+layout.svelte` (header), `src/lib/urls.ts` (+ test), `src/lib/labels.ts`, `src/routes/ingredienti/[id]/+page.svelte` (+ test), `src/app.css.test.ts`, `src/routes/schedario/page.test.ts`, `e2e/ingredient-page.spec.ts`, `e2e/site.spec.ts`, `README.md`.
- Overlap with `card-box-home`: both may change the header in `src/routes/+layout.svelte` and the `site-layout` spec ("Back link" mentions `/`); the later merge resolves the conflict. The `ingredient-page` spec refers to "the order of the `home-page` capability", which `card-box-home` removes; `ingredient-list` defines the same order and can be referenced instead.
- No new dependency, no schema change, no new ADR.
