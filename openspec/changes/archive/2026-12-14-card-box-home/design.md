## Context

- `/` is the provisional home: `src/routes/+page.server.ts` loads `listRecipes` and `listIngredients` (`src/lib/server/catalog.ts`) and `+page.svelte` renders two lists. Tests: `e2e/home.spec.ts` (status, title, header, viewport, 404, nothing from outside), `e2e/site.spec.ts` ("home with content", "home without content"), the "link of the home is served" tests of `e2e/recipe-page.spec.ts` and `e2e/ingredient-page.spec.ts`, `src/lib/server/catalog.test.ts`.
- `src/routes/+layout.svelte` renders the header (site-name link to `/`) and `main.page` (max 42rem, centred).
- `/schedario` (`card-index`) is an `ol.box` with a `--color-line` border and a background mixing `--color-line` and `--color-paper`; it appears with no animation.
- Tests run without a browser: Vitest unit and component tests (`svelte/server`), Playwright at HTTP level only. Client behaviour (animation, reduced motion, history) is verified by manual steps in `README.md`.
- In parallel: `side-drawer` adds the ☰ to the header in `+layout.svelte`, the `/ingredienti` list (using `listIngredients` and `byName`) and changes the ingredient page back link; `card-extract-animation` animates the card on `/schedario`.

## Goals / Non-Goals

**Goals:**
- The click decision (animate, follow, ignore) in a pure function with unit tests; the component only wires events and runs the animation.
- The box stays a plain `<a href="/schedario">`: keyboard, no JavaScript, modified clicks and reduced motion all rely on the link's normal behaviour.
- Timing in one place.

**Non-Goals:**
- Any animation on `/schedario` (the zoom ends there; the card index stays still).
- A pixel-perfect match between the last frame of the zoom and `/schedario`: only the same colours, no flash.
- Content above the box other than the title.

## Decisions

### Page structure

`src/routes/+page.svelte` is rewritten; `src/routes/+page.server.ts` is deleted (the home reads no data). Markup:

```
<h1 class="title"> <span class="sr-only">{siteName}</span> <svg aria-hidden="true">…</svg> </h1>
<a class="box" href={cardIndexPath} aria-label={openBoxLabel} onclick={…}> <svg aria-hidden="true">…</svg> </a>
```

The `sr-only` text gives the `h1` its exact accessible text. An `svg` `<text>` is not used as the accessible name because screen readers read it inconsistently. `openBoxLabel = 'Apri lo schedario'` goes into `src/lib/labels.ts`. The link keeps the existing `eslint-disable` comment pattern for `svelte/no-navigation-without-resolve`. The `<title>` stays `{siteName}`.

### Embroidered title

- Inline SVG with a `viewBox`, `width: 100%` and a `max-width` so it scales with the column and never overflows at 360 px. A `<text>` in `var(--font-serif)` uses `textLength` and `lengthAdjust="spacingAndGlyphs"`, so the varying width of system fonts always fits the `viewBox`. The Generator may set it on one line or two ("Ricettario" / "collaborativo") if that reads better at 360 px.
- Stitch effect: the letters drawn twice. First a pastel thread fill. Then a dashed stroke (`stroke-dasharray`, round caps) in a darker thread on top, for the running stitch. Optionally a dashed border or a thin fabric band behind it, also in SVG/CSS. Colours only through `var(--thread-…)`.
- `src/app.css` gets the thread colours as custom properties (`--thread-rose`, `--thread-sage`, `--thread-butter`, `--thread-sky` or similar, warm and pastel, plus a darker stitch colour if needed). Readability is a manual check. Pastel fills alone are too light on cream, so the darker dashed stroke carries the contrast.

### The box

- Inline SVG of a closed vintage recipe box, seen from the front and slightly from above: body, a lid as its own group (`<g class="lid">`), hinge, a small metal latch/handle, a decorative band or corners. Fills from the palette (`--color-line`, `--color-accent`, `--color-ink`, `--color-paper`) and, if useful, the thread colours. No text inside.
- Size: `width: min(24rem, 100%)`, centred (`margin-inline: auto`, `display: block`).
- Focus: a visible `:focus-visible` outline in `--color-accent` with an offset. Hover may change the cursor and the colour or shadow, but nothing moves.

### Opening animation

`src/lib/home-box.ts` (pure, shared, outside `server/`):
- `lidMs = 500`, `zoomMs = 700`.
- `boxClick(click, state)` with `click = { button, ctrlKey, metaKey, shiftKey, altKey }` and `state = { reducedMotion, opening }` returns `'animate' | 'follow' | 'ignore'`. `opening` → `'ignore'` for any click. Otherwise a non-primary button or any modifier → `'follow'`, `reducedMotion` → `'follow'`, else `'animate'`. Keyboard Enter on a link dispatches a primary click with no modifier, so it animates.

In the page, `onclick`:
- `'follow'`: do nothing (the browser or SvelteKit's router follows the link).
- `'ignore'`: `preventDefault()`.
- `'animate'`: `preventDefault()`, set `opening = true`, run the two phases, then `goto(cardIndexPath)`.

`reducedMotion` is read at click time with `matchMedia('(prefers-reduced-motion: reduce)').matches`.

Phases, with the Web Animations API (`element.animate(...)`, awaiting `.finished`), so the code controls the order and the end without `animationend` bookkeeping:
1. **Lid** (`lidMs`): the lid group rotates or skews open around its hinge (`transform-box: fill-box`, origin at the hinge) and reveals the dividers' tops inside the box.
2. **Zoom** (`zoomMs`): the box is lifted into a `position: fixed` layer at its current place (`getBoundingClientRect`). It scales up around the opening of the box, centred in the viewport, until the opening fills the viewport. A "top view" layer fades in at the same time: a plain rectangle in the `/schedario` box colours (the `--color-line` border, the background `color-mix(in srgb, var(--color-line) 35%, var(--color-paper))`) with a few divider edges. The page gets `overflow: hidden` on `html` only while opening, so the scaled box adds no scrollbar.
3. `await goto(cardIndexPath)`: one history entry, as the link would create.

Alternatives considered:
- a CSS 3D scene (`preserve-3d`) rotating the box to a true top view: more realistic, but fragile across WebKit and Chromium and harder to keep readable;
- CSS keyframes with `animationend`: two events to chain and no promise.

The fade-in top-view layer gives the "top view" with plain 2D transforms.

Back to the home: SvelteKit's client router remounts `+page.svelte` on Back, so `opening` and the inline styles start fresh. For a full page load (e.g. the link followed without JavaScript, then Back with the bfcache), a `pageshow` listener with `event.persisted` resets the state and cancels the animations (`getAnimations().forEach(a => a.cancel())`). The `html` overflow is restored when the component is destroyed and on reset.

`/schedario` is not touched: it already appears with no animation.

### Header on the home

`+layout.svelte` keeps `<header>` on every page, with the shared menu component (the ☰ button and the drawer of `site-menu`) always rendered, and renders the site-name link only when `page.route.id !== '/'` or `page.error` is set (`$app/state`), so an error page shown at `/` keeps the link. On the home the header therefore holds only the menu. The `site-menu` requirement "Menu button and drawer on every page" is modified to say so. No other page changes.

### What goes

- `src/routes/+page.server.ts` (deleted) and `listRecipes` (only the home used it) with its assertions in `catalog.test.ts`. `listIngredients`, its test and `byName` stay for `side-drawer`.
- `e2e/site.spec.ts`: the "home with content" list and re-import tests, the `section` helper and "home without content". "Neither the home nor the card index has a back link" and the photo tests stay.
- `e2e/recipe-page.spec.ts` "the link of the home is served": removed. "The ingredient links are served" already covers site-urls "Ingredient path is served".
- `e2e/ingredient-page.spec.ts` "the link of the home is served": replaced by "the recipe links are served" (site-urls "Recipe path is served").
- `e2e/home.spec.ts` stays, rewritten for the new home (the README's "E2E port" steps run it).

### Tests

- Unit: `src/lib/home-box.test.ts` ("Click decision"); `src/app.css.test.ts` (at least two `--thread-` properties; the home uses `var(--thread-` and no hex/`rgb(` colour; "Apri lo schedario" in `labels.ts` and not in the home).
- Component (`svelte/server`): `src/routes/page.test.ts` renders the home. One `h1` read as "Ricettario collaborativo" with the drawing `aria-hidden`; one link `href="/schedario"` with `aria-label="Apri lo schedario"` and no visible text; no `img`, no `data:`. A layout component test is not needed: e2e covers the header.
- HTTP e2e: `e2e/home.spec.ts` covers "Page served", "Header on the home", "Header on the error page", "Nothing from outside" (with no `img`/`data:`), "Link markup", "Card index path is served" and "Home uses them" (the box link). `e2e/site.spec.ts` covers "No lists" and "Empty database". `e2e/card-index.spec.ts` covers "Header on another page" and "Card index uses them" (the tab `href` is `cardPath(id)`), adding the assertions only where no test has them yet.
- Manual (README "Home"): embroidered look, size and look, keyboard, without JavaScript, open and land, second click, Back, modified click, reduced motion.

## Risks / Trade-offs

- [Overlap with `side-drawer`] → both changes edit `src/routes/+layout.svelte` (header), the site-layout requirement "Site header and identity" and the site-menu requirement "Menu button and drawer on every page" (it asked for the site-name link on every page, so this change modifies it; `side-drawer` is integrated, which makes it a plain delta), the site-urls requirement "URL scheme" (`side-drawer` adds `/ingredienti`), `e2e/ingredient-page.spec.ts` and `e2e/site.spec.ts`, `src/lib/labels.ts`, and the README description and "Back link" manual step (`side-drawer` changes the ingredient page back link to "← Ingredienti"). The second to integrate gets merge conflicts in code and spec text, for the Resolver. Keeping `listIngredients` and `byName` avoids a conflict on the catalog.
- [Overlap with `card-extract-animation`] → it edits `/schedario` only; this change does not touch it. Its arrival must stay still (card-index "no animation" on arrival).
- [System fonts vary between devices] → `textLength` keeps the title inside its box; the look varies slightly (ADR 0003 consequence).
- [The zoom's last frame and `/schedario` do not match exactly (header, scroll position)] → same colours, so no flash; checked manually.
- [`goto` fails (e.g. server down)] → SvelteKit falls back to a full navigation; the Back reset via `pageshow` covers the bfcache.

## Migration Plan

None: no data or schema change. Rollback: revert the change (the provisional home comes back).
