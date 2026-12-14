## 1. Pure logic

- [x] 1.1 Create `src/lib/card-motion.ts` with `Box`, `extractFrame`, `cardMotionMs` and `cardMotionDuration` (design.md, "Pure module"). Unit tests in `src/lib/card-motion.test.ts`: card-index scenarios "Start and end of the movement" and "When the card moves", plus a tab wider than the card (scale above 1)

## 2. The page

- [x] 2.1 In `src/routes/schedario/+page.svelte` keep the tab links by recipe id and the last open card `shown`; render `IndexCard card={shown}` inside a wrapper `div` that keeps the card's sizing (tall card still scrolls inside) (design.md, "Wiring in the page")
- [x] 2.2 Add the `extract` transition on the wrapper: tab and card measured at its start, `extractFrame` as `transform`, `cubicOut`, duration from `cardMotionDuration` with `prefersReducedMotion.current` and the arrival rule (design.md, "A FLIP transition" and "Wiring in the page")
- [x] 2.3 Move the dimming from `dialog::backdrop` to the dialog's background and fade only its alpha with a transition of the same duration; the dialog logic of `card-index` (hash, history, `fromTab`, Escape, click outside, `showModal`) unchanged
- [ ] 2.4 Check that `src/routes/schedario/page.test.ts` and `e2e/card-index.spec.ts` still pass (`npm run test:e2e -- e2e/card-index.spec.ts`). Both stay unchanged, except one markup check in `page.test.ts`: in "shows the card named by the hash as a dialog labelled by its title", which expects `<article class="card"` right after `<dialog …>`, allow the card wrapper between the dialog and the card (design.md, "Wiring in the page", "Wrapper"). Nothing else in either file changes

## 3. Documentation

- [x] 3.1 `README.md`: in the description, the card slides out of its tab and back in (still under reduced motion); in "Manual steps" → "Card index", update "Open, Back, Forward", "Click outside and Escape", "Direct address" and "Phone" and add "Turned round", "Leaving the page" and "Reduced motion", one per manual scenario of card-index "Card animation"

## 4. Checks

- [ ] 4.1 Run the local checks: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`
