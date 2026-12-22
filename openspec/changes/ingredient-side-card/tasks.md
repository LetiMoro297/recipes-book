## 1. Data and pure logic

- [ ] 1.1 Add to `catalog.ts` the ingredient-card query (by ids) and return it from the card index and recipe page loads; unit tests
- [ ] 1.2 Add the "room on the right" pure function with the unit tests of its scenario

## 2. Ingredient card

- [ ] 2.1 Extract the cost signs into a component used by the ingredient page; keep its tests passing
- [ ] 2.2 Move the paper card and taped photo rules to one shared place used by `IndexCard.svelte`; keep its tests passing
- [ ] 2.3 Create the ingredient card component (content, look, labelled region, link label in `labels.ts`); render tests of the content scenarios

## 3. Pages

- [ ] 3.1 Card index: open from the card's names inside the dialog, replace, close order on click and Escape, placement, focus, close on narrowing; tests of what the server render shows
- [ ] 3.2 Layout and recipe page: faded arrow through context, open, replace, click outside, Escape, placement, focus, close on narrowing and on leaving; tests including plain links and no card in the server HTML

## 4. Docs

- [ ] 4.1 Add the manual steps of the scenarios to `docs/manual-steps.md`, mention the ingredient card in `README.md` where the pages are described
