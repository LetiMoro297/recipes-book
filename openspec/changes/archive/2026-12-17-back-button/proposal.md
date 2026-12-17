## Why

Pages deeper in the site (a recipe, an ingredient, the card index) have no quick way back, especially on a phone or in the installed PWA, which has no browser bar. The human wants a small back button, always in the same place, that does what the browser's Back does.

## What Changes

- A back button on every page except the home: a rounded rectangle showing a large line-drawn return arrow (an inline SVG, not the character "←"), in the site's paper and ink colours, fixed at the bottom right of the viewport. It is a link to `/` (so it works without JavaScript) whose click is taken over by a script, accessible name "Indietro".
- With JavaScript it behaves like the browser's Back when the site has a previous page in this tab, and goes to the home otherwise (page opened directly from a link, a bookmark or the installed app).
- On `/schedario` with a card open the button closes the card first, exactly as Escape and a click outside do (the card is a modal dialog, so the button is repeated inside it, above the dimming).
- `src/lib/back.ts` holds the behaviour (testable without a browser); `src/lib/BackButton.svelte` is the one component, rendered by the shared layout and by the card dialog. The label is defined once in `src/lib/labels.ts`.
- `README.md` follows: description and manual steps.
- The "Not elsewhere" scenario of the back link and two e2e tests that looked for "←" in the whole HTML now look in the page content (`main`) only, since the new button is outside it.

Out of scope: the back link "← Scheda ricetta" / "← Ingredienti" of the recipe and ingredient pages (unchanged), a button on the home, a forward button, keyboard shortcuts, a swipe gesture, animations, any change to the menu, to how the card opens or closes, or to the not-found page's own "Torna alla home" link.

## Dependencies

None.

## Capabilities

### New Capabilities

- `back-button`: the button, where it is shown, how it looks and what it does.

### Modified Capabilities

- `card-index`: "Opening and closing the card" (the back button closes the open card).
- `site-layout`: "Back link" (the scenario "Not elsewhere" looks at the page content, not at the whole HTML).

## Impact

- New: `src/lib/back.ts` and `src/lib/back.test.ts`, `src/lib/BackButton.svelte` and `src/lib/BackButton.test.ts`, `e2e/back-button.spec.ts`.
- Changed: `src/lib/labels.ts` (`backLabel`), `src/routes/+layout.svelte`, `src/routes/schedario/+page.svelte`, `e2e/site.spec.ts`, `e2e/ingredient-list.spec.ts`, `README.md`.
- No new dependency, no new ADR: the decisions are about the interface and how it works, which the specs state.
