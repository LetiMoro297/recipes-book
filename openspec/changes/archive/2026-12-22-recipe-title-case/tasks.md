## 1. Rule

- [x] 1.1 Add `src/lib/add-content/title-case.ts` with tests for the scenarios of "Recipe title casing"

- [x] 1.2 In `title-case.ts`, capitalise the first letter rather than the first character, with tests for the scenario "Title not starting with a letter"

## 2. Terminal

- [x] 2.1 Capitalise and confirm the title in `askField` (`terminal.ts`), with tests for the scenarios of "Title casing confirmation"

## 3. Site

- [x] 3.1 Capitalise the title in `submit` (`wizard.ts`), with tests for "Title initial on the title screen"
- [x] 3.2 Show the two choices in `FieldScreen.svelte` (texts in `labels.ts`), with tests of what can be tested without clicking; add the manual scenarios to `docs/manual-steps.md`; run `npm run test:e2e -- add-wizard`

## 4. Content and docs

- [x] 4.1 Set `title: Torta al cioccolato` and `index_title: cioccolato` in `content/recipes/torta-al-cioccolato.yaml`; `npm run content:import` passes
- [x] 4.2 State the title rule and the add behaviour in `docs/content.md`
