## Context

- `src/routes/+layout.svelte` renders the header (the centred site name link to `/`) and `main.page`; the not-found and error pages (`src/routes/+error.svelte`) render inside it. `src/error.html` is the static fallback when the layout itself fails.
- `src/lib/server/catalog.ts` has `listIngredients(db)`: `{ id, name }[]` sorted with `byName` (`src/lib/sort.ts`: Italian collator, base sensitivity, id tie-break). The provisional home uses it and is left untouched.
- `src/lib/urls.ts` has `ingredientPath(id)`, `sections.ingredients` (`'ingredienti'`) and `cardIndexPath`. The route folder `src/routes/ingredienti/[id]/` exists; the list goes in `src/routes/ingredienti/`.
- `src/lib/labels.ts` holds the interface texts (`homeLinkLabel`, `cardLinkLabel`, `cardIndexTitle`, ...); `src/lib/site.ts` has `pageTitle(title)`.
- `BackLink.svelte` takes `href` and `label`. `src/app.css.test.ts` asserts the back link texts in `labels.ts` and forbids `100vh`, `100dvh` and `min-height` in every `.svelte` file but the layout.
- The card on `/schedario` is a modal `<dialog>` opened with `showModal()`: everything outside it is inert while it is open.
- Tests: Vitest unit tests, component tests with `svelte/server` (`$app/state` mocked, as in `src/routes/error-page.test.ts`), Playwright at HTTP level only. Client behaviour (opening, focus, motion) is checked by manual steps in `README.md`.

## Goals / Non-Goals

**Goals:**
- A menu that works with no script, made accessible by the browser itself; JavaScript only adds what HTML cannot do.
- The current-entry logic in a pure function with a unit test; the component only renders.

**Non-Goals:**
- Any change to the home page or the `home-page` spec (`card-box-home`).
- A phone-specific design: the drawer only has to work and stay readable at 360 px.
- Browser e2e tests.

## Decisions

### Popover API for the drawer

The drawer is `<nav id="site-menu" popover aria-label="Menu">` (popover `auto`, the default). The ☰ button has `popovertarget="site-menu"` (toggles), the ✕ button `popovertarget="site-menu" popovertargetaction="hide"`. With no script the browser gives: opening and closing from the buttons, Escape, light dismiss on a click outside, the top layer, the `::backdrop` for the dimming, the expanded state of the invoker in the accessibility tree (so no `aria-expanded` attribute is written: a static one would be wrong half of the time), and the focus returned to the invoker when the popover hides with the focus inside it. Without JavaScript the entries are plain links and every navigation is a full page load, so the drawer is closed on the new page.

Alternatives: a `<dialog>` with `showModal()` (needs a script to open, so no-JS needs a second mechanism; `command`/`commandfor` invokers are too recent); `<details>` (no Escape, no light dismiss, no top layer); CSS `:target` (adds history entries and fights the card index hash).

### What the script adds

In `src/lib/SiteMenu.svelte`, small handlers on the `nav`:
- `toggle` event, `newState === 'open'`: focus the ✕ button. Not the `autofocus` attribute: Svelte focuses an `autofocus` element on mount, which would touch focus on every page load.
- `focusout` whose `relatedTarget` is outside the `nav` and is not the ☰ button: `hidePopover()` (Tab past the last entry or Shift+Tab before ✕ closes the drawer, since the page behind is dimmed). A `relatedTarget` of `null` (click on nothing, window blur) is ignored: light dismiss handles clicks.
- `afterNavigate` (`$app/navigation`): `hidePopover()` when open. The layout stays mounted across client navigations, so the drawer would otherwise stay open after choosing an entry. A click on the entry of the current page also navigates (to the same URL) in SvelteKit; if the Generator finds it does not trigger `afterNavigate`, a `click` handler on the entries closes the drawer instead.

`hidePopover()` is guarded with `matches(':popover-open')` (it throws on a closed popover in some browsers).

### Current entry

`src/lib/site-menu.ts`, shared and pure:
- `menuEntries`: `[{ label: recipesLabel, href: cardIndexPath }, { label: ingredientsLabel, href: ingredientsPath }]`.
- `currentEntry(pathname)`: the entry whose `href` equals `pathname`, else `undefined`.

The component reads `page.url.pathname` from `$app/state`, which is set during server rendering too, so `aria-current="page"` is in the HTML and works without JavaScript. The hash of `/schedario#<id>` is not in `pathname`, so "Ricette" stays current with a card open.

### Labels and URLs

- `src/lib/labels.ts`: `menuLabel = 'Menu'`, `closeMenuLabel = 'Chiudi il menu'`, `recipesLabel = 'Ricette'`, `ingredientsLabel = 'Ingredienti'` (drawer entry, list page title and `h1`, ingredient back link), `noIngredientsLabel = 'Nessun ingrediente.'`. `homeLinkLabel` is removed: after this change nothing uses it (the error pages write their link themselves and are unchanged). The provisional home keeps its own literal texts: `card-box-home` removes it.
- `src/lib/urls.ts`: `ingredientsPath = \`/${sections.ingredients}\``.
- `site-urls` gets a separate ADDED requirement instead of a MODIFIED "URL scheme": `card-box-home` runs in parallel and may modify that requirement (its scenarios cite the home); a MODIFIED block from both would make the second archive overwrite the first.

### Header and look

- `+layout.svelte` renders `<SiteMenu />` inside the header's `.page` box, before the site name link. The header becomes a three-column grid (`auto 1fr auto`, the last an empty spacer as wide as the button) so the name stays centred; at 360 px the name may wrap, never overflow.
- ☰: a square button of about 2.75rem (a comfortable touch target), ink colour, no background, a visible focus outline in the palette.
- Drawer: `position: fixed; inset: 0 auto 0 0; width: min(18rem, 85vw); height: auto; margin: 0` (popover UA styles centre it; reset them), paper background, a right border in `--color-line`, a soft shadow, padding, `overflow-y: auto`. No `100vh`/`100dvh`/`min-height` (forbidden in components by `src/app.css.test.ts`): `inset` gives the full height.
- Entries: a list of large serif links. The current one is bold with a left accent bar (`--color-accent`) and no link underline.
- Dimming: `nav::backdrop` with the ink colour at low opacity.
- Motion: under `@media (prefers-reduced-motion: no-preference)` only, `transition` of `transform` (`translateX(-100%)` → `0`), `display` and `overlay` with `allow-discrete`, about 200 ms, with `@starting-style` for the entry; the `::backdrop` fades its opacity the same way. Under `reduce` nothing is declared, so the drawer appears at once. Browsers without `@starting-style` simply show it without the slide.

### `/ingredienti`

- `src/routes/ingredienti/+page.server.ts`: `{ ingredients: listIngredients(getDb()) }` (the home's logic, reused as is).
- `src/routes/ingredienti/+page.svelte`: `<title>` `pageTitle(ingredientsLabel)`, `<h1>` `ingredientsLabel`, a `ul` of `<a href={ingredientPath(id)}>{name}</a>`, or `<p>` `noIngredientsLabel`. Default content column styles; the list markup may be styled lightly (no bullets, comfortable line height) in the palette.

### Back link

The ingredient page passes `ingredientsPath` and `ingredientsLabel` to `BackLink`. Its HTML becomes `<a href="/ingredienti"><span aria-hidden="true">←</span> Ingredienti</a>`.

### Tests

- Unit: `src/lib/site-menu.test.ts` (`currentEntry`, "Current entry from the path"), `src/lib/urls.test.ts` (`ingredientsPath`).
- Component (`svelte/server`, `$app/state` mocked): `src/lib/SiteMenu.test.ts` (markup, popover attributes, labels, `aria-current` for each path); `src/routes/ingredienti/page.test.ts` (title, `h1` without `sr-only`, links in order, empty message, escaping, no "←"); the ingredient page test for the new back link.
- Static: `src/app.css.test.ts` (labels defined once, both pages use `BackLink`; `SiteMenu.svelte` used by the layout only; its transitions only under `no-preference`).
- HTTP e2e: `e2e/site-menu.spec.ts` ("On every page", "Current entry", "Popover markup"); `e2e/ingredient-list.spec.ts` (page served, links served, empty database, reflects the database, names are text, order, nothing from outside); `e2e/ingredient-page.spec.ts` and `e2e/site.spec.ts` updated for the back link.
- Manual: opening, closing, focus, motion, no-JS, card index and look, in `README.md`.

## Risks / Trade-offs

- [Popover baseline is 2024 (Safari 17, Firefox 125)] → acceptable for a personal PWA on current browsers; older ones show no working menu, and the pages stay reachable through their own links.
- [Focus may leave the drawer for the dimmed page] → the `focusout` handler closes it; without JavaScript the drawer stays open and focus goes on in document order, which is acceptable.
- [`afterNavigate` may not fire for a click on the current page's entry] → fallback click handler (see above); checked by the manual step.
- [`card-box-home` also changes the header and the home] → the later of the two merges resolves the conflict in `src/routes/+layout.svelte`; the header layout here is a small grid easy to merge. Its removal of `home-page` leaves `ingredient-page` citing the home's order: `ingredient-list` defines the same order.
- [Popover inside the header's stacking context] → the top layer ignores it; no `z-index` needed.

## Migration Plan

None: a new route, a header button and a link change. Rollback: revert the change.
