## 1. URLs and labels

- [ ] 1.1 In `src/lib/urls.ts` add `cardIndexPath` and `cardPath(id)` (design.md, "Labels and URLs"). In `src/lib/urls.test.ts` extend "builds the page paths" with `cardPath('pasta-aglio-olio')` and `cardIndexPath` (site-urls scenario "Paths built")
- [ ] 1.2 In `src/lib/labels.ts` add `cardLinkLabel`, `recipeLinkLabel` and `cardIndexTitle` (design.md, "Labels and URLs")

## 2. Pure logic

- [ ] 2.1 Create `src/lib/card-index.ts` with `indexLetters`, `byIndexKey`, `fileCards`, `titleParts`, `cardIngredients` and `openCardId` (design.md, "Pure module"). Unit tests in `src/lib/card-index.test.ts`, one per card-index scenario they cover: "Empty database" and "Empty letters still shown" (26 groups `A`–`Z`, empty ones included), "Filed by index title", "Sorted within a letter", "Accented letter filed under its base letter", "Equal keys ordered by id", "Index part in bold", "Whole title in bold", "Index part in the middle", "Index part repeated in the title" (on `titleParts`), "Ingredients once, linked, without quantities" (on `cardIngredients`), "Card from the address"

## 3. Data

- [ ] 3.1 In `src/lib/server/catalog.ts` add `listCards(db)` and export its `Card` type (design.md, "One load with every card"). In `src/lib/server/catalog.test.ts`: the card fields of a recipe (diet, course name, tools, allergens, times, difficulty, photo, ingredients unique in first-appearance order) and that no description, servings, source, notes, steps or quantity is returned; cards in index-key order
- [ ] 3.2 Create `src/routes/schedario/+page.server.ts` loading `{ cards: listCards(getDb()) }`

## 4. Shared components

- [ ] 4.1 Move the difficulty hats of `src/routes/ricette/[id]/+page.svelte` into `src/lib/Difficulty.svelte` (prop `level`), markup and style unchanged, and use it in the recipe page; `src/routes/ricette/[id]/page.test.ts` passes unchanged
- [ ] 4.2 Give `src/lib/BackLink.svelte` the props `href` and `label`; the ingredient page passes `/` and `homeLinkLabel`, the recipe page `cardPath(recipe.id)` and `cardLinkLabel`. Update the tests: `src/app.css.test.ts` (both texts defined in `labels.ts`, not written in the pages; both pages use `BackLink`), `src/routes/ricette/[id]/page.test.ts` ("Scheda ricetta" with `href="/schedario#pasta-aglio-olio"`, no "Torna alla home"), `e2e/recipe-page.spec.ts` (site-layout "On the two pages"), `e2e/ingredient-page.spec.ts` unchanged in meaning ("On the two pages"), `e2e/site.spec.ts` (`/` and `/schedario` contain neither text: "Not elsewhere")

## 5. The card

- [ ] 5.1 Create `src/lib/IndexCard.svelte`: one card from a `Card`, content in the order of card-index "Card content" (heading with `id="card-title"`, taped photo only when there is one, "Ingredienti" with the linked names, times, tools, `Difficulty`, course, allergens, "Vai alla ricetta →" with the arrow `aria-hidden`), `data-diet` on its root, look of "Card look" and design.md "Look" (CSS only, no `data:` URL)
- [ ] 5.2 Component test `src/lib/IndexCard.test.ts` (render with `svelte/server`, as `src/routes/ricette/[id]/page.test.ts` does): scenarios "Full card", "Ingredients once, linked, without quantities", "Times and difficulty", "Parts left out without data", "Not on the card", "Link to the recipe page", "Allergens in EU order", "Diet of the card", and "Texts are text" for the card

## 6. The page

- [ ] 6.1 Create `src/routes/schedario/+page.svelte`: `<title>` from `pageTitle(cardIndexTitle)`, `h1` with class `sr-only`, the box from `fileCards` with the markup of design.md "Look", tabs from `titleParts` linking to `cardPath(id)` with `data-diet`; no back link; box look of card-index "Card index look"
- [ ] 6.2 In the same page, the open card from the hash and the `<dialog>` with its closing rules (design.md, "Open card from the URL hash" and "The card is a modal `<dialog>`"); no transition or animation
- [ ] 6.3 Component test `src/routes/schedario/page.test.ts`: title and `h1` ("Page served"), 26 dividers in order with empty letters, tabs after the right divider and in order, bold part, `data-diet`, escaped title, and no open card in the server render ("Server-rendered box")
- [ ] 6.4 HTTP e2e `e2e/card-index.spec.ts` (with `serve` and `content` of `e2e/support.ts`): "Page served", "Card index path is served", "Empty database", "Filed by index title", "Texts are text", "Reflects the database", "Nothing from outside", "Server-rendered box"; run it with `npm run test:e2e -- e2e/card-index.spec.ts`, then the changed `e2e/recipe-page.spec.ts`, `e2e/ingredient-page.spec.ts` and `e2e/site.spec.ts`

## 7. Docs

- [ ] 7.1 In `README.md`, "Description": add the card index `/schedario` (the A–Z box, tabs, card opened at `/schedario#<id>`) and change the recipe page's back link; say the home is still provisional and does not link to it yet
- [ ] 7.2 In `README.md`, "Manual steps": update "Back link" (the recipe page shows "← Scheda ricetta" and opens its card; the ingredient page keeps "← Torna alla home"); add a section "Card index" with one bullet per manual scenario of card-index ("Open, Back, Forward", "Click outside and Escape", "Direct address", "Unknown id", "Paper, colours and tape", "Box and scroll", "Phone"), with the content to import (recipes under several letters, the three diets, one with a photo and one with many ingredients)

## 8. Checks

- [ ] 8.1 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
