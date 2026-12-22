## Context

The ingredient names on the card (`IndexCard.svelte`, inside a modal `<dialog>` on `/schedario`) and on the recipe page are links to `/ingredienti/<id>`. The faded arrow is `BackButton` without `href`; the layout renders the page's one.

## Decisions

- **Data comes with the page.** A `catalog.ts` query returns, for a set of ingredient ids, what the card shows (id, name, category, diet, cost, allergens, photo). Both server loads add it: the recipe's ingredients, or all those of the cards. The content is small and local, so no endpoint, no fetch on click, no loading or error state. `preloadData` of the ingredient route was the alternative: it brings async races for nothing.
- **Progressive enhancement.** The names stay links. A click handler calls `preventDefault` only for a plain click with room; otherwise the browser and SvelteKit do the rest.
- **Room is measured at the click**, by a pure function of viewport width (`clientWidth`, without scrollbar), content width (32rem or 42rem) and root font size. One function serves both pages; no device detection, "phone" is just no room. A resize listener closes a card that no longer fits.
- **Component state, no history.** The open ingredient is a variable of the page, reset when the recipe (or recipe card) changes or closes.
- **Placement**: `position: fixed`, 16rem wide, 1rem right of the content (`50% + half content + 1rem`), centred vertically, its maximum height leaving the arrow's corner free. On `/schedario` it is inside the `<dialog>`, as anything outside a modal dialog is unreachable.
- **Escape is handled on `keydown`** (with `preventDefault`), not only on the dialog's `cancel`: Chrome lets a second `cancel` without user activation close the dialog regardless, which would leave the recipe card state open with no dialog. Without an ingredient card on a recipe page the key is left alone (shopping list popover).
- **Click outside**: on `/schedario` the dialog's handler covers the whole screen; on a recipe page a window listener. Both ignore clicks in the ingredient card, on ingredient names and on the faded arrow.
- **Faded arrow on the recipe page**: the layout provides a Svelte context through which a page asks for the faded form; it is released when the page is left. Not a module-level state (shared between server requests), and `BackButton` stays rendered only by the layout and the card dialog.
- **Shared look**: the paper card rules (and the taped photo) move from `IndexCard.svelte` to one place used by both cards; the euro signs of the ingredient page become a component, as `Difficulty.svelte`.

## Risks / Trade-offs

- The thresholds (1088 px on the card index, 1248 px on a recipe page) differ, so at some widths the card opens on one and not the other. Accepted: each follows the space really free.
- No DOM test environment: clicks, keys, focus and placement are manual steps; the content and the room rule are unit tested.
