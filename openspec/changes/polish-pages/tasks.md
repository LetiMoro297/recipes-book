## 1. Season all year

- [ ] 1.1 `seasonCells` in `src/lib/ingredient-view.ts` marks all 12 cells `inSeason` when the months are empty; the ingredient page always renders the strip and loses the "Tutto l'anno" branch; update `ingredient-view.test.ts`, the page's `page.test.ts` and `e2e/ingredient-page.spec.ts` (the two "Tutto l'anno" tests become scenarios "All year" and "All twelve months written"); no "Tutto l'anno" is left in `src` or `e2e` except as an absence check

## 2. Empty space

- [ ] 2.1 Find the cause of the empty area under the content (real browser, short and long pages), record it in the commit message, and fix it in the shared layout (`src/routes/+layout.svelte`, `src/app.css`); test: scenario "Rule in the shared layout" (in `src/app.css.test.ts` or a layout test)

## 3. Back link

- [ ] 3.1 `homeLinkLabel` in `src/lib/labels.ts` and `src/lib/BackLink.svelte`; both pages render it first; component tests of both pages and e2e specs for scenarios "On the two pages", "Not elsewhere" and "One definition"; update the Page order scenarios in the existing tests

## 4. Docs

- [ ] 4.1 `README.md` manual steps: "Short and long pages" and "Look" of the back link under "Look and layout", and "Strip highlighted" under "Ingredient page"; update the sentence about the ingredient page if it mentions the all-year text
