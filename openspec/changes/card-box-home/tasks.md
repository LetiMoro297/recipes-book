## 1. Remove the provisional home

- [x] 1.1 Delete `src/routes/+page.server.ts`; remove `listRecipes` from `src/lib/server/catalog.ts` and its assertions from `src/lib/server/catalog.test.ts`, keeping `listIngredients` and its assertions (design.md, "What goes")
- [x] 1.2 In `e2e/site.spec.ts` remove the list and re-import tests of "home with content", the `section` helper and "home without content"; keep "neither the home nor the card index has a back link" and the photo tests. Add the cookbook-home scenarios "No lists" (recipe `torta`, ingredient `aglio`: no "Torta", no "Aglio", no link to `/ricette/` or `/ingredienti/`, no empty messages) and "Empty database" (HTTP 200)
- [x] 1.3 In `e2e/recipe-page.spec.ts` remove "the link of the home is served"; in `e2e/ingredient-page.spec.ts` replace it with "the recipe links are served": `/ricette/aglio-olio`, linked from `/ingredienti/aglio`, answers 200 (site-urls "Recipe path is served")

## 2. Pure logic and labels

- [x] 2.1 Create `src/lib/home-box.ts` with `lidMs`, `zoomMs` and `boxClick` (design.md, "Opening animation"); unit tests in `src/lib/home-box.test.ts` for cookbook-home "Click decision", every case of the scenario
- [x] 2.2 Add `openBoxLabel = 'Apri lo schedario'` to `src/lib/labels.ts`

## 3. Header

- [x] 3.1 In `src/routes/+layout.svelte` render the site-name link only when `page.route.id !== '/'` or `page.error` is set; the `<header>` stays on every page (design.md, "Header on the home")

- [ ] 3.2 In `src/routes/+layout.svelte` make sure the menu (button and nav, through the shared menu component) is rendered on every page including `/`, outside the condition that hides the site-name link; on `/` the header holds only the menu (site-menu "Menu button and drawer on every page")
- [ ] 3.3 In `e2e/site-menu.spec.ts` split the markup test: for every page but `/` keep the parts in order up to the site name link (site-menu "On every page"); for `/` check the button and the nav parts in order and that the header has no `<a href="/">` and not "Ricettario collaborativo" (site-menu "On the home"). Keep the "current page" test unchanged. Run `npm run test:e2e -- e2e/site-menu.spec.ts e2e/home.spec.ts`

## 4. The home

- [x] 4.1 Add the `--thread-<name>` pastel colours to `src/app.css` (design.md, "Embroidered title"); in `src/app.css.test.ts` assert at least two are defined, the home uses `var(--thread-` and writes no hex or `rgb(` colour, and "Apri lo schedario" is in `labels.ts` and not in the home (cookbook-home "Thread colours defined once", "Label defined once")
- [x] 4.2 Rewrite `src/routes/+page.svelte`: `<title>` `{siteName}`, the embroidered `h1` (`sr-only` text + `aria-hidden` SVG) and the box link (`href={cardIndexPath}`, `aria-label={openBoxLabel}`, `aria-hidden` SVG with a separate lid group, about 24rem wide and centred, visible `:focus-visible`), as in design.md "Page structure", "Embroidered title" and "The box"; no motion yet
- [x] 4.3 Add the click handling and the two phases with the Web Animations API, then `goto(cardIndexPath)`, the `html` overflow lock, and the reset on remount and on `pageshow` with `persisted` (design.md, "Opening animation"); nothing moves under reduced motion
- [x] 4.4 Component test `src/routes/page.test.ts` (render with `svelte/server`): cookbook-home "Title markup" and "Link markup" (one `h1` read as "Ricettario collaborativo" with the drawing `aria-hidden`; exactly one link, `href="/schedario"`, `aria-label="Apri lo schedario"`, no visible text), no `img` and no `data:`

## 5. HTTP e2e

- [x] 5.1 Rewrite `e2e/home.spec.ts`. Cover cookbook-home "Page served" (one `h1`, then the box link) and "Link markup". Cover site-layout "Header on the home" (`lang="it"`, a `header` with no link to `/` and no site name) and keep "Header on the error page" and the other 404 tests. Cover "Nothing from outside" (also no `img`, no `data:`) and site-urls "Home uses them" and "Card index path is served" (the box link answers 200 with the card index). In `e2e/card-index.spec.ts` assert the header link on `/schedario` (site-layout "Header on another page") and that a tab links to `cardPath(id)` (site-urls "Card index uses them"), only where no test does it yet
- [x] 5.2 Run `npm run test:e2e -- e2e/home.spec.ts e2e/site.spec.ts e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts e2e/card-index.spec.ts`

## 6. Docs

- [x] 6.1 In `README.md`, "Description": replace the provisional home with the new home (embroidered title, the box that opens into `/schedario`, no header name link on the home); remove "it does not link to the card index yet"
- [x] 6.2 In `README.md`, "Manual steps": in "Look and layout", "Header and 404" says the header link is on every page but the home. Add a section "Home" with one bullet per manual scenario of cookbook-home: "Embroidered look", "Size and look", "Keyboard", "Without JavaScript", "Open and land", "Second click", "Back to the home", "Modified click", "Reduced motion" (DevTools > Rendering > `prefers-reduced-motion: reduce`)

## 7. Checks

- [x] 7.1 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
