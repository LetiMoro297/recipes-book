## 1. Home button

- [x] 1.1 Add the "+ Aggiungi" button to `src/routes/+page.svelte` (design.md); update `src/routes/page.test.ts` (two links, button markup, style rules of the scenario "Rule in the home")
- [x] 1.2 Update `e2e/home.spec.ts`: two links in `main`, box first; button markup; no "+" link on the other pages

## 2. Menu

- [x] 2.1 Remove the "Aggiungi" entry from `src/lib/site-menu.ts`; update `src/lib/site-menu.test.ts` and `src/lib/SiteMenu.test.ts`
- [x] 2.2 Update `e2e/site-menu.spec.ts` and the menu assertion of the choice page in `e2e/add-wizard.spec.ts` (no entry, none current)

## 3. Docs and checks

- [x] 3.1 `README.md`: the menu has two entries; the home has the "+ Aggiungi" button
- [x] 3.2 `docs/manual-steps.md`: update "Menu" (keyboard, current entry); in "Aggiungi" replace "Menu entry" with the home button and add its look, keyboard, no-JavaScript and zoom checks
- [x] 3.3 Run the local checks and `npm run test:e2e -- e2e/home.spec.ts e2e/site-menu.spec.ts e2e/add-wizard.spec.ts`

## 4. Leaving while the box opens

- [x] 4.1 In `src/routes/+page.svelte`, cancel the opening when the home is left (design.md); add `beforeNavigate` to the `$app/navigation` mock of `src/routes/page.test.ts`, with a test that a `link` navigation resets the box and a `goto` one does not, as far as it can be checked without a browser
- [x] 4.2 `docs/manual-steps.md`: add the checks of "Leaving the home while the box opens"
- [x] 4.3 Run the local checks and `npm run test:e2e -- e2e/home.spec.ts`

## 5. Box click while a page is loading

- [ ] 5.1 Replace the behaviour of commit 0499a82 with "A box click supersedes the pending navigation" (design.md, fallback included); update `src/lib/home-box.test.ts` and `src/routes/page.test.ts` to match
- [ ] 5.2 `docs/manual-steps.md`: replace the step "Box click while a page is loading" with the three scenarios of the requirement
- [ ] 5.3 Run the local checks and `npm run test:e2e -- e2e/home.spec.ts`
