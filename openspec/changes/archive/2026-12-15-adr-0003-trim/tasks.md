## 1. ADR

- [x] 1.1 In `docs/adr/0003-paper-cookbook-look-and-diet-colours.md`: remove the bullet "No outside resources" and the sentence "Phone first, scaling up to desktop." from "Look" (the rest of "Look" stays); remove the Context sentences "pleasant to browse on a phone in the kitchen and on a desktop" (keep the rest of the sentence) and "The app is a PWA that must keep working without a network connection."; remove the Consequence "The fonts depend on what the device has: the serif look varies slightly between devices."; set `Date` to `2026-12-08, updated 2026-12-10, 2026-12-15` and `Change` to `add-site-theme, updated by card-index, adr-0003-trim` (design.md, "The ADR is edited, not superseded")

## 2. Tests

- [x] 2.1 In `src/app.css.test.ts` delete the test `loads nothing from outside`
- [x] 2.2 In `e2e/home.spec.ts`: drop the viewport assertion and "viewport" from the title of the first test; in `the home loads nothing from another origin` keep the no-`<img`/no-`data:` check and the `@font-face` check on every linked stylesheet, drop the origin check and rename the test (e.g. `the home has no image, no data URL and no font file`); remove what becomes unused
- [x] 2.3 Delete the test `nothing comes from another origin` in `e2e/card-index.spec.ts`, `e2e/recipe-page.spec.ts`, `e2e/ingredient-page.spec.ts` and `e2e/ingredient-list.spec.ts`, and any helper or import left unused
- [x] 2.4 Run `npm run test:e2e -- e2e/home.spec.ts e2e/card-index.spec.ts e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts e2e/ingredient-list.spec.ts`: all pass

## 3. Code comment

- [x] 3.1 In `src/app.css` remove the comment "System fonts only: the app must work offline and load nothing from outside." and nothing else

## 4. README

- [x] 4.1 "Description": remove the sentence "The site loads nothing from outside, so it works offline as a PWA."
- [x] 4.2 "Look and layout": remove the "Phone and desktop" and "Offline" steps
- [x] 4.3 "Menu": in "Look and phone" drop the 360 px parts and rename it "Look" (at 1280 px the button and the drawer read as part of the paper cookbook; the drawer is a narrow column at the left)
- [x] 4.4 "Ingredient list": replace "Phone and desktop" with "Look": at 1280 px with many ingredients the names are listed in the cookbook palette, as links in the content column
- [x] 4.5 "Ingredient page" and "Recipe page", "Look and layout": keep only the 1280 px parts (cream background, warm brown text, serif heading; for the recipe page also the ingredients and the servings control readable and usable); the placeholder sentence stays
- [x] 4.6 "Home": in "Embroidered look" and "Size and look" drop the 360 px parts
- [x] 4.7 "Card index": in the "Phone" step drop "the tabs and an open card are readable without zooming" and "with no horizontal scrolling during or after"; keep the click on a tab then outside the card, for a short recipe and the one with many ingredients, the card sliding out and back, and the tall card scrolling inside once at rest

## 5. Specs and checks

- [x] 5.1 In `openspec/specs/site-layout/spec.md` change the `Purpose` line to: "Defines the shared look of the site (a paper cookbook, diet colours), its Italian header and identity, page titles and the not-found and error page." (the archive sync does not touch it)
- [x] 5.2 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
- [x] 5.3 Search `README.md`, `docs/` (except `docs/roadmap.md`), `src/`, `e2e/` and `openspec/specs/` for "outside resource", "another origin", "same origin", "system fonts", "mobile first", "phone first", "without zooming" and "horizontal scrolling": no match left that states a removed rule (a match in an unrelated sentence, e.g. the `origin` field of ingredients, stays)
