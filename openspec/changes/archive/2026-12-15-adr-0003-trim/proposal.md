## Why

ADR 0003 holds two decisions that bring no value for now: "No outside resources" (system fonts only, nothing loaded from another site) and "Phone first, scaling up to desktop". The human wants them gone, with everything that states or depends on them. The code does not change: it simply stops being bound by these two rules.

## What Changes

- `docs/adr/0003-paper-cookbook-look-and-diet-colours.md`:
  - remove the bullet "No outside resources" and, from the "Look" bullet, the sentence "Phone first, scaling up to desktop" (the rest of "Look" stays);
  - remove what only motivated or followed from them: the Context sentences on browsing on a phone and on the offline PWA, and the Consequence "The fonts depend on what the device has";
  - update the date and the change line as the ADR template expects (`updated 2026-12-15`, `updated by adr-0003-trim`).
- Specs (delta specs of this change):
  - `site-layout`: the requirement "Mobile first, no outside resources" is removed with its three scenarios (viewport meta, nothing from outside, phone and desktop); "Back link" no longer says "system fonts".
  - `cookbook-home`, `card-index`, `ingredient-page`, `recipe-page`, `ingredient-list`, `site-menu`: the clauses "system fonts only", "nothing from another origin" and "mobile first", the "at 360 pixels … no horizontal scrolling, readable without zooming" clauses and the "centred column at 1280 pixels" clauses are removed, with the scenarios that only checked them ("Nothing from outside", "Phone", "Phone and desktop"). Everything else in these requirements stays word for word.
  - Where a scenario checks something else at 360 or 1280 pixels (photo crop, back link look, short and long pages, the tall card scrolling inside and sliding at 360 px), the viewport width is only the test condition: it stays.
  - OpenSpec cannot drop a scenario from a modified requirement, so where scenarios go, the requirement is removed and re-added under a new name with the same text minus the removed clauses: "Card index look" → "Card index appearance", "Embroidered title" → "Embroidered home title", "Look" → "Page look" (`ingredient-page`, `recipe-page`), "Ingredient list look" → "Ingredient list appearance", "Menu look" → "Menu appearance". Nothing else refers to the old names.
- Tests: the automated checks of the removed rules go away: `loads nothing from outside` in `src/app.css.test.ts`, the viewport meta assertion and the origin check in `e2e/home.spec.ts` (the checks of the home's own rules, no image, no `data:` URL, no `@font-face`, stay), and `nothing comes from another origin` in the four other e2e files.
- `README.md`: the description sentence "The site loads nothing from outside, so it works offline as a PWA", and the manual steps of the removed scenarios ("Phone and desktop" in Look and layout and in Ingredient list, "Offline", "Look and phone" in Menu, the no-horizontal-scrolling part of "Phone" in Card index, and the 360 px parts of the Look and layout steps of the recipe page, the ingredient page and the Home).
- `src/app.css`: the comment "System fonts only: the app must work offline and load nothing from outside" is removed; the font stacks and every other line are unchanged.

Out of scope: any behaviour change (the code, the styles, the viewport meta tag, the manifest and the service worker stay as they are); `docs/roadmap.md` (maintained by the Orchestrator); the other decisions of ADR 0003 (colours, Italian interface, index cards, embroidered title with no font file, reduced motion); a new ADR.

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-layout`: requirement "Mobile first, no outside resources" removed; "Back link" reworded.
- `cookbook-home`: "Embroidered title" (renamed "Embroidered home title") and "Recipe box link" lose the origin and the 360 pixel clauses.
- `card-index`: "Card look" loses the origin clause; "Card index look" (renamed "Card index appearance") loses the origin, system fonts and phone clauses; "Card animation" loses the "no horizontal scrolling" clause of its "Phone (manual)" scenario.
- `ingredient-page`: "Page order" and "Photo" lose the mobile first and origin clauses; "Look" (renamed "Page look") loses the system fonts, origin and phone clauses.
- `recipe-page`: same as `ingredient-page`.
- `ingredient-list`: "Ingredient list look" (renamed "Ingredient list appearance") loses the origin, system fonts, phone and desktop clauses.
- `site-menu`: "Menu look" (renamed "Menu appearance") loses the system fonts, origin and phone clauses.

## Impact

- Changed: `docs/adr/0003-paper-cookbook-look-and-diet-colours.md`, `README.md`, `src/app.css` (a comment), `src/app.css.test.ts`, `e2e/home.spec.ts`, `e2e/card-index.spec.ts`, `e2e/recipe-page.spec.ts`, `e2e/ingredient-page.spec.ts`, `e2e/ingredient-list.spec.ts`, and the `Purpose` line of `openspec/specs/site-layout/spec.md`.
- No new dependency, no schema change, no new ADR, no behaviour change.
