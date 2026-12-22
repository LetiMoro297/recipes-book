## Why

The site has three ways back (the bottom-right arrow, the `← …` links, history), and the arrow's destination depends on how the page was reached. The human wants one way back that works like `cd ..` in a tree: the arrow always goes up one level.

## What Changes

- **BREAKING**: the bottom-right arrow goes to the parent page, never through history:

  | On | The arrow goes to |
  |---|---|
  | a recipe page | `/schedario` (no card open) |
  | an ingredient page | `/ingredienti` |
  | any "Aggiungi" wizard step | `/aggiungi` (draft kept) |
  | `/schedario`, `/ingredienti`, `/aggiungi`, error pages | the home |

- The links `← Scheda ricetta` and `← Ingredienti` are removed.
- With a card open in `/schedario` the arrow is faded and does nothing; the card closes by click outside or Esc (or the browser's Back).
- Unchanged: the wizard's `Precedente`, the browser's Back (history), the arrow's look and place, no arrow on the home.

## Out of scope

- `ingredient-side-card` (next change of the roadmap).
- The home's slow-network Back bug (roadmap "Ideas").
- The "Torna alla home" link of the error pages.

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `back-button`: goes up one level instead of behaving like Back; faded while a card is open.
- `card-index`: the arrow no longer closes the card; no recipe-page back link to arrive from.
- `site-layout`: the back links are removed.
- `recipe-page`, `ingredient-page`: the back link leaves the page order.
- `site-add-wizard`: the arrow no longer moves between wizard screens.

## Impact

`src/lib/BackButton.svelte`, `src/lib/urls.ts`, `src/lib/labels.ts`, the layout, the card index, recipe and ingredient pages; `src/lib/back.ts` and `src/lib/BackLink.svelte` deleted; their unit and e2e tests; `README.md`, `docs/manual-steps.md`. No dependency, database or content change.
