## Why

The card index should feel like a paper recipe box: a card is pulled out of the box to be read and put back when done. `card-index` opens and closes the card with no animation; this change adds the movement.

## What Changes

- Opening a card from its tab (or with Forward): the card slides out of the box from its tab's place and comes over the box, to where it shows today. The dimming over the box fades in with it.
- Closing it (Back, click outside, Escape): the card slides back into the box, into its tab's place, and the dimming fades out.
- Closing while the card is still sliding out (or reopening while it slides back) turns it round from where it is, with no jump.
- Arriving at the page with a card already open (`/schedario#<id>` opened directly, reloaded, or reached from "← Scheda ricetta"): the card is already there, with no animation, as the box itself arrives with no animation. Closing it afterwards slides it back into its tab.
- Leaving the page while a card is open (its "Vai alla ricetta" or an ingredient link, Back to another page): the next page shows at once, with no animation.
- Under `prefers-reduced-motion` (ADR 0003): nothing moves or fades; the card and the dimming just appear and disappear.
- `README.md`: description and manual steps of the card index updated for the animation, reduced motion and the phone.

Out of scope: the new home with the box that opens into `/schedario` (`card-box-home`); the side drawer and `/ingredienti` (`side-drawer`); any other animation (the box, the page arrival, scrolling); browser e2e tests (a roadmap idea); any change to the card's content or look at rest.

## Dependencies

`card-index` (integrated): `/schedario`, the card in a modal `<dialog>` opened from the URL hash, `src/lib/IndexCard.svelte` under a single `{#if}`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `card-index`: "Opening and closing the card" no longer says opening and closing have no animation; new requirement "Card animation" (slide out from the tab, slide back in, no animation on arrival, none under reduced motion).

## Impact

- New: `src/lib/card-motion.ts` (pure geometry and timing of the movement) and its unit test.
- Changed: `src/routes/schedario/+page.svelte` (transitions on the card and the dimming, last open card kept for the closing movement, tab elements), `README.md`.
- No new runtime dependency (Svelte's own transitions and `prefersReducedMotion`). No new ADR: ADR 0003 already requires a still version under reduced motion.
