## Why

Looking up an ingredient from a recipe means leaving the recipe. On a desktop there is empty space to the right of the recipe card and of the recipe page, enough for a small card about the ingredient.

## What Changes

- Where there is room on the right, clicking an ingredient name on the `/schedario` recipe card or on the recipe page opens an ingredient card there, styled like the recipe card: photo if any, name, category, diet, cost, allergens, link to the full ingredient page.
- Another ingredient replaces its content.
- Click outside or Esc closes the ingredient card first, then (on `/schedario`) the recipe card.
- While it is open the back arrow is faded and does nothing, on the recipe page too (the page is not dimmed).
- On phones, and wherever there is no room on the right, the ingredient name stays a plain link to the full page.

## Out of scope

- Description, season, origin and recipe list on the ingredient card.
- A shorter or different card for narrow screens.
- Animation of the ingredient card (it appears and disappears at once).
- A URL or history entry for the ingredient card.
- Opening it from anywhere else (shopping list, ingredient index).

## Dependencies

`back-up-one-level` (integrated and archived): the faded form of the back arrow.

## Capabilities

### New Capabilities

- `ingredient-card`: the ingredient card beside a recipe: when it opens, its content, how it closes.

### Modified Capabilities

- `card-index`: a click outside or Esc closes the ingredient card before the recipe card.
- `back-button`: also faded while an ingredient card is open on a recipe page.

## Impact

New components in `src/lib/`, the card index and recipe pages with their server loads, `src/lib/server/catalog.ts`, the layout, `IndexCard.svelte`, the ingredient page (shared cost signs), `src/app.css`, `docs/manual-steps.md`, `README.md`. No dependency, database or content change.
