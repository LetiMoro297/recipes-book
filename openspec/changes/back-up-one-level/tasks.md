## 1. The arrow goes up

- [ ] 1.1 Add `parentPath` to `src/lib/urls.ts`, with unit tests for the "Back button parent page" scenario.
- [ ] 1.2 Make `BackButton.svelte` a plain link to its `href`, faded and inert without one; the layout passes the parent (`/` on errors). Delete `src/lib/back.ts` and `back.test.ts`. Update `BackButton.test.ts`.
- [ ] 1.3 In `schedario/+page.svelte` render the faded button in the card dialog. Update `schedario/page.test.ts`.
- [ ] 1.4 Update `e2e/back-button.spec.ts`: the `href` of the arrow on every page, the error pages included.

## 2. Remove the back links

- [ ] 2.1 Delete `BackLink.svelte` and its uses in the recipe and ingredient pages, and the `cardLinkLabel` label. Update the two page tests, `src/app.css.test.ts`, `e2e/recipe-page.spec.ts`, `e2e/ingredient-page.spec.ts` and `e2e/site.spec.ts`.

## 3. Docs

- [ ] 3.1 `README.md`: describe the arrow as going up one level; remove the two back links.
- [ ] 3.2 `docs/manual-steps.md`: rewrite the "Back link", "Back and forward", "Ways back", "Card" (back button) and "Direct address" bullets to match the specs.
- [ ] 3.3 In `openspec/specs/back-button/spec.md` rewrite the "Purpose" line (a delta cannot change it): the button goes up one level and is faded while a card is open.
