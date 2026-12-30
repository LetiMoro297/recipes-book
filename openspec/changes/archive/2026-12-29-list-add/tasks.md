## 1. Core

- [x] 1.1 `new-entries.ts`: types, cleaning, match key, resolving a name (reuse, unit plurals included, free id, errors), with unit tests
- [x] 1.2 `new-entries.ts`: `withNewEntries`, reading an untrusted `new_entries`, pruning unused ones; draft types; unit tests
- [x] 1.3 Draft store keeps valid `new_entries` for both kinds and edits; pruning on entry removal and in `submit`; unit tests

## 2. Save

- [x] 2.1 Parsers of `submit.ts` resolve new entries, rewrite references and return the used ones; unit tests (stored equal entry, unused, malformed)
- [x] 2.2 Carry them through `Addition`/`Rows`; insert statements in `write.ts` with positions, before content; tests of `saveAddition` (recipe, ingredient, taken id, refused) 
- [x] 2.3 Pass them in the add action and `saveRecipeEdit`; tests of the save routes, edit conflict included
- [x] 2.4 After merging `ingredient-edit`: its save writes the new entries; test with a new category

## 3. Wizard

- [x] 3.1 Text screens component (name, then plural for units) with labels in `labels.ts`; component tests
- [x] 3.2 `FieldScreen` and `ChoicesInput`: "Altro…", local new entries, empty lists; component tests
- [x] 3.3 Page hosts and `redirectTarget` use `withNewEntries`; tests that list screen, summary and hub show new entries, also after a reload

## 4. Docs

- [x] 4.1 `docs/content.md`: new entries in "Site wizard" and "Save"; run the local checks
