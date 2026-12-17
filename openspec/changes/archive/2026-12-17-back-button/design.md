## Context

- `src/routes/+layout.svelte` renders the header (menu and, except on the home, the site name) and `<main>`. It decides "not the home" with `page.route.id !== '/' || page.error`.
- The card index (`src/routes/schedario/+page.svelte`) shows a card in a `<dialog>` opened with `showModal()`. A modal dialog makes the rest of the page inert and covers it: a button of the layout is neither clickable nor reachable by keyboard while a card is open. The page already has `close()`: `history.back()` when the card was opened from a tab, otherwise `goto('/schedario', { replace: true })`.
- `src/lib/BackLink.svelte` is a different thing (a link to a fixed target at the top of a page) and stays as it is.

## Goals / Non-Goals

**Goals:**
- A back button on every page but the home, in the paper and ink colours, fixed at the bottom right.
- Back like the browser's Back; home when the site has no previous page; close the card first on `/schedario`.

**Non-Goals:** see "Out of scope" in `proposal.md`.

## Decisions

### A link to `/`, with a click handler

The button is `<a href="/" aria-label="Indietro">` holding one inline SVG (see "The arrow is an inline SVG"). Without JavaScript it is a plain link to the home, which is the specified fallback ("no previous page"); with JavaScript the click handler calls `preventDefault()` and runs the behaviour. A modified click (Ctrl, Cmd, Shift, Alt, or a button other than the primary) is left to the browser, as for the box on the home (`src/lib/home-box.ts` does the same): the pure function `plainClick` in `src/lib/back.ts` tells them apart. Why not a `<button>`: it would do nothing without JavaScript. Why `aria-label`: the visible text is only an arrow.

### The arrow is an inline SVG

The human's reference is a line-drawn "return" arrow, which no text character gives, and the glyph "←" is too small and font-dependent. The arrow is an inline `<svg>` in the component: `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, `aria-hidden="true"`, with one `<path d="M9 3L4 8L9 13M4 8H15A5 5 0 0 1 20 13V20">`: the chevron (tip at 4,8, arms to 9,3 and 9,13, a right angle), the shaft from the tip to the right (to x 15), then a quarter circle of radius 5 turning down, then a straight stroke down to y 20. The drawing spans x 4–20, y 3–20: about as tall as wide. `currentColor` makes it follow the ink colour of the button. No image file (ADR 0003) and no dependency. The drawing is scaled by the CSS size of the `svg` (2.25rem).

### "Is there a previous page of the site?" asks the Navigation API

`goBack()` in `src/lib/back.ts` calls `history.back()` when `navigation.canGoBack` is true, otherwise `goto('/')`. The Navigation API lists only the same-origin entries of the tab, so `canGoBack` is exactly "a previous page of the site exists", also after a reload, after Back and after a replaced entry. The alternatives are worse: `history.length` counts other sites' pages; a flag set in `afterNavigate` goes wrong after Back to the first page, after a reload and after the card index's `replace` navigation; `document.referrer` is empty for a bookmark but also for some in-site cases. When `navigation` does not exist (an old browser) `goBack()` goes to the home: always safe. The API is read through `globalThis` with a local type, so no lib typing is assumed.

`goto('/')` pushes a normal history entry, like following the link.

### The card index passes its own `close`

`BackButton.svelte` takes an optional `onback` function, `goBack` by default. The layout renders it with no props. The card index renders a second one **inside** its `<dialog>`, after the card, with `onback={close}`: inside the dialog it is not inert, it sits in the top layer above the dimming at the same place as the layout's button (both are `position: fixed` at the bottom right), and it runs the page's own `close()`, so it closes a card exactly as Escape and a click outside do (including `history.back()` when the card came from a tab). The layout's button stays under the dialog, inert and covered; it is not removed, because a card can only be open on `/schedario` and `close()` needs the page's state, not the layout's. After the card is closed the layout's button works again as in any other page (the next press goes back).

Alternative rejected: the layout's button hides while a card is open and the page shows nothing: the human wants the button to close the card.

### Placement and markup

The layout renders `<BackButton />` after `</main>`, with the same condition as the site-name link, so it also appears on the not-found and error pages and not on the home. It is outside `<header>` and `<main>`, which keeps the page content, the header and the existing tests that read them unchanged. It is a fixed element, so it does not change the page height ("Page fills the viewport" is unaffected).

### Look

Styles in the component, palette custom properties only (ADR 0003): `--color-paper` background, `--color-ink` arrow and 1px border, a border radius of about 0.5rem, a fixed size of 3.5rem square (the arrow is 2.25rem; the button grew with it, and it is a comfortable touch target), `position: fixed; right: 1rem; bottom: 1rem`, a `z-index` above the page content, the accent focus outline of the menu button, no transition. A subtle shadow is allowed. No image file.

## Risks / Trade-offs

- The button covers a corner of the page content, and on a small phone a corner of the open card: accepted by the human's choice of place; the manual scenario checks that it does not hide the controls of the pages at 360 px.
- A browser without the Navigation API always goes to the home, even when it could go back. Accepted: the supported browsers have it.
- No new runtime dependency.
