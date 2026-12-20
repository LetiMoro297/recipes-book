## 1. Position

- [x] 1.1 In `src/lib/card-index.ts` add a pure helper that gives the position fraction of a divider letter: `indexLetters.indexOf(letter) / (indexLetters.length - 1)`, and 0 for a letter not in the list. Unit tests in `src/lib/card-index.test.ts`: `A` is 0, `Z` is 1, `N` is 13/25, consecutive letters differ by the same step, a non-letter ("#", "", "a") is 0. Run `npm run test:unit -- src/lib`: all pass
- [x] 1.2 In `src/routes/schedario/+page.svelte` set the fraction on each `.divider` and make its tab sit at `fraction × (divider width − tab width)` in CSS, as in `design.md` (no pixel or percent maximum in the code; the recipe tabs unchanged)

## 2. Tests

- [x] 2.1 In `src/routes/schedario/page.test.ts` check that the 26 dividers carry the fraction 0 for `A`, 13/25 for `N`, 1 for `Z`, with equal steps, and that the recipe tabs are unchanged. Run `npm run test:unit -- src/routes/schedario`: all pass

## 3. Docs

- [x] 3.1 In `README.md` add to the card index description that the divider tabs are spread from left (`A`) to right (`Z`) with equal steps, and add the manual steps "Tabs spread across the divider" (360 and 1280 px) and "Follows the width" next to the other card index manual steps

## 4. Checks

- [x] 4.1 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
