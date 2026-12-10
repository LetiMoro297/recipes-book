## 1. URLs and labels

- [x] 1.1 In `src/lib/urls.ts` add `ingredientsPath`; in `src/lib/urls.test.ts` assert it is `/ingredienti` (site-urls "Path built")
- [x] 1.2 In `src/lib/labels.ts` add `menuLabel`, `closeMenuLabel`, `recipesLabel`, `ingredientsLabel` and `noIngredientsLabel`, and remove `homeLinkLabel` (design.md, "Labels and URLs")

## 2. Back link

- [x] 2.1 The ingredient page passes `ingredientsPath` and `ingredientsLabel` to `BackLink`. Update `src/routes/ingredienti/[id]/page.test.ts`, `src/app.css.test.ts` ("One definition": `ingredientsLabel` and `cardLinkLabel` in `labels.ts`, no literal text or `<a href="/">` in the pages), `e2e/ingredient-page.spec.ts` (site-layout "On the two pages": `href="/ingredienti"`, "Ingredienti", no "Torna alla home"), `e2e/site.spec.ts` and `src/routes/schedario/page.test.ts` ("Not elsewhere": no "←" and no "Scheda ricetta" on `/`, `/schedario`, `/ingredienti`)

## 3. Ingredient list

- [x] 3.1 Create `src/routes/ingredienti/+page.server.ts` and `+page.svelte` (design.md, "`/ingredienti`")
- [x] 3.2 Component test `src/routes/ingredienti/page.test.ts`: title, one `h1` "Ingredienti" without `sr-only`, links in the order given, empty message and no link, escaped name, no "←"
- [x] 3.3 HTTP e2e `e2e/ingredient-list.spec.ts` (with `serve` and `content` of `e2e/support.ts`): "Page served", "Links are served", "Empty database", "Reflects the database", "Names are text", "Case and accents", "Nothing from outside", site-urls "Ingredient list path is served"

## 4. Menu

- [x] 4.1 Create `src/lib/site-menu.ts` with `menuEntries` and `currentEntry(pathname)` (design.md, "Current entry"); unit test `src/lib/site-menu.test.ts` for "Current entry from the path"
- [x] 4.2 Create `src/lib/SiteMenu.svelte`: ☰ button, popover `nav` with ✕ and the entries, `aria-current="page"` on the current entry, the script handlers and the look and motion of design.md ("Popover API for the drawer", "What the script adds", "Header and look"); no `100vh`, `100dvh` or `min-height`
- [x] 4.3 In `src/routes/+layout.svelte` render `SiteMenu` in the header before the site name, with the three-column header (design.md, "Header and look")
- [x] 4.4 Component test `src/lib/SiteMenu.test.ts` (`$app/state` mocked): markup and order of "On every page", "Popover markup", `aria-current` for `/schedario`, `/ingredienti` and `/` ("Current entry")
- [x] 4.5 In `src/app.css.test.ts`: the four menu texts are defined in `labels.ts` and not written in `SiteMenu.svelte`; only `+layout.svelte` imports `SiteMenu` ("One definition"); in `SiteMenu.svelte` every `transition` is inside `@media (prefers-reduced-motion: no-preference)` ("Still under reduced motion")
- [x] 4.6 HTTP e2e `e2e/site-menu.spec.ts` (with imported content): "On every page" for `/`, `/schedario`, `/ingredienti`, `/ingredienti/<id>`, `/ricette/<id>`, `/no-such-page`; "Current entry"; "Popover markup". Run it and `e2e/ingredient-list.spec.ts`, `e2e/ingredient-page.spec.ts`, `e2e/site.spec.ts`, `e2e/home.spec.ts` (header regex still matches) with `npm run test:e2e -- <file>`

## 5. Docs

- [ ] 5.1 In `README.md`, "Description": the menu on every page (☰, "Ricette" → `/schedario`, "Ingredienti" → `/ingredienti`), the `/ingredienti` list, and the ingredient page's back link "← Ingredienti"
- [ ] 5.2 In `README.md`, "Manual steps": update "Back link" (ingredient page: "← Ingredienti" opens `/ingredienti`; the home, the card index and the ingredient list do not show it); add a section "Menu" with one bullet per manual scenario of site-menu ("Open and close with the mouse", "Keyboard and focus", "Current entry looks different", "Slide and reduced motion", "JavaScript disabled", "Card index", "Look and phone"); add the `/ingredienti` "Phone and desktop" step

## 6. Checks

- [ ] 6.1 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
