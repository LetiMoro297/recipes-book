## Context

- `src/routes/schedario/+page.svelte` derives the open card from `page.url.hash` (`openCardId`) and renders `{#if open}<dialog …><IndexCard card={open} /></dialog>{/if}`. The dialog is opened with `showModal()` by an attachment, fills the viewport with a transparent background and centres the card; `dialog::backdrop` dims the box. `close()` uses `history.back()` when the card came from a tab (`fromTab`), else `goto(cardIndexPath, { replace: true, … })`.
- `IndexCard.svelte` renders an `<article class="card">` with `max-height: 100%` and `overflow: auto`, so a tall card scrolls inside the dialog.
- Svelte 5.60: transitions (`transition:`, `in:`, `out:`) are local by default, run as Web Animations from a `css(t, u)` function, reverse when interrupted (`transition:`), and keep the outroing branch in the DOM with its effects paused. `svelte/motion` exports `prefersReducedMotion`, a reactive media query.
- No browser test runs (README, "Manual steps"); Vitest runs in the `node` environment. Movement is verified by manual steps; its arithmetic and timing by unit tests on pure functions.

## Goals / Non-Goals

**Goals:**
- The movement of card-index "Card animation", with the geometry and the timing rules in a pure module with unit tests; the page only wires them to Svelte transitions.
- No change to the dialog logic of `card-index` (hash, history, focus, Escape, click outside) nor to `IndexCard.svelte`.

**Non-Goals:**
- Pulling the card out with a 3D or perspective effect, shadows that change, or a clip that reveals it from behind the box edge: a flat move-and-grow reads as "out of the box" in a box seen from above and stays cheap on a phone.
- Animating anything else (box, page arrival, scroll).

## Decisions

### A FLIP transition from the tab's rectangle

The card wrapper gets one bidirectional Svelte `transition:` (custom function, `extract`). When it starts, the function measures the card at rest (`node.getBoundingClientRect()`; the node has no transform at that point) and the tab of the card (`getBoundingClientRect()` of its link), and returns `{ duration, easing, css }` where `css(t)` applies the frame of `extractFrame(tab, card, t)` as `transform: translate(x, y) scale(s)` with `transform-origin: top left`. Uniform scale keeps the text proportions; the card starts with its top-left corner on the tab's top-left corner and its width equal to the tab's.

Why: transform-only animations run on the compositor, smooth on a phone; Svelte's transition is already what drives the `{#if}`, so opening and closing need no extra state machine; a bidirectional `transition:` reverses from the current frame when interrupted ("Turned round"). Alternatives: Svelte `crossfade`/`send`/`receive` (needs a node on both sides; the tab stays in the box, so it would be duplicated); View Transitions API (works on the whole document, harder to keep the box still and to gate for arrival; Firefox support recent); a CSS `@keyframes` with custom properties (still needs the measured rectangles from script).

### Pure module `src/lib/card-motion.ts`

Shared, outside `server/`, no DOM:
- `type Box = { left: number; top: number; width: number }` (a `DOMRect` fits).
- `extractFrame(tab: Box, card: Box, t: number)`: `{ x, y, scale }` with `x = (tab.left − card.left)(1 − t)`, `y = (tab.top − card.top)(1 − t)`, `scale = s + (1 − s)t` where `s = tab.width / card.width`. `t` is the eased progress, 0 at the tab, 1 at rest (Svelte gives the same `t` for the closing, from 1 to 0).
- `cardMotionMs = 450`, one constant to tune the speed.
- `cardMotionDuration({ reducedMotion, arrived })`: 0 when `reducedMotion` or `arrived` (the card was open when the page arrived), else `cardMotionMs`.

Easing: `cubicOut` from `svelte/easing` (fast start, soft landing; reversed on closing by Svelte, so the card leaves gently and drops quickly into the box).

### Wiring in the page

- **Tab elements**: the page keeps the tab links by recipe id (a `Map` filled by an attachment on each tab link, removed on detach). The transition looks the tab up at its start, so it uses the tab's position at that moment (after any scroll).
- **Last open card**: `shown` holds the last card that was open, set whenever `open` is a card. The `{#if open}` branch renders `IndexCard card={shown}` and passes `shown.id` to the transition, so the closing card keeps its content and finds its tab after `open` has become undefined. If no tab is found (not expected), the frame starts from the card's own rectangle, i.e. no movement.
- **Arrival**: when the page component is created it records whether a card is open (from the hash of the address it arrived at; on the client `page.url` carries it). Only the **opening** of that card is an arrival (`arrived` true, duration 0); the flag is consumed by that first opening, so its closing and every later opening are animated. Whether Svelte would play the intro at the first render anyway does not matter: the duration is 0. Leaving the page needs nothing: a local transition does not run when the whole page component is destroyed.
- **Reduced motion**: `prefersReducedMotion.current` read at each transition start; duration 0 then. Svelte with duration 0 shows and removes the elements at once.
- **Wrapper**: the transition is on a `div` around `<IndexCard>` in the page (transitions apply to elements, not components), not on `IndexCard` itself. The wrapper keeps the card's sizing chain: `display: flex`, `max-height: 100%`, the width the card had (up to `32rem`), so a tall card still scrolls inside.
- **Dimming**: the dimming moves from `dialog::backdrop` (which a Svelte transition cannot reach) to the dialog's own background (`::backdrop` transparent), and the dialog gets a transition of the same duration that only animates its `background-color` alpha from 0 to the current dim, so it does not fade the card with it. The click-outside test (`e.target === e.currentTarget`) is unchanged.

### No new runtime dependency

Svelte's transitions, `svelte/easing` and `svelte/motion` cover everything; no animation library.

### Tests

- Unit: `src/lib/card-motion.test.ts`: `extractFrame` ("Start and end of the movement", plus a tab wider than the card: scale above 1, still correct), `cardMotionDuration` ("When the card moves").
- Existing component and HTTP tests stay green: the server render has no open card, so no transition runs there (`src/routes/schedario/page.test.ts`, `e2e/card-index.spec.ts` unchanged), except the one markup check of `page.test.ts` that expects the card right after `<dialog …>`: it admits the card wrapper in between.
- Manual: the scenarios marked manual in card-index "Card animation", in `README.md` "Card index".

## Risks / Trade-offs

- [Hydration may set the open card in a later update than the creation, or a bidirectional transition may not tell its opening from its closing] → the rule is on the opening of the card open at arrival, not on timing; the Generator picks the mechanism (e.g. `in:`/`out:` with the same function if needed) and the manual step "Arrival with a card open" checks it with a direct address and with "← Scheda ricetta".
- [Scaling makes the card's text tiny at the start] → it lasts 0.45 s and the card is at full size at rest; a non-uniform scale would distort it more.
- [Closing towards a tab outside the viewport moves the card out of the screen] → accepted: it goes back to where it is filed; the box is never scrolled to the tab (card-index: the box does not move).
- [The page can be scrolled under the open dialog, so the tab moves] → the tab is measured at the start of each movement.
- [Interrupted transitions and `showModal`] → the dialog stays in the DOM, open and modal, until the closing movement ends; the box stays inert meanwhile, so a tab cannot be clicked during the closing.

## Migration Plan

None: client behaviour only. Rollback: revert the change.
