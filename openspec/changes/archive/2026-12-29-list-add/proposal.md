## Why

Courses, units, tools and ingredient categories can only come from the first load: whoever adds a recipe or an ingredient cannot go on when the entry they need is missing.

## What Changes

- On the questions for course, ingredient category, unit and tools, the wizard offers "Altro…", which opens a text screen.
- The entry is cleaned (spaces; first letter upper case, units all lower case) and added to its list. A unit also asks its plural, optional.
- An entry equal to an existing one apart from case, spaces and accents reuses it; for a unit, its plural counts too.
- New courses and categories go last. Units and tools stay alphabetical.
- A new entry is written only when the recipe or ingredient that uses it is saved, in the same batch.
- Works when adding a recipe or an ingredient, for the new ingredients of a recipe and when editing a recipe or an ingredient.

## Capabilities

### New Capabilities

- `list-entries`: adding entries to the four lists from the wizard: the choice, cleaning, reuse, draft and save.

### Modified Capabilities

- `site-add-wizard`: list questions offer "Altro…", also when the list is empty; choices, drafts, navigation and server parser take the new entries into account.
- `content-add-core`: a draft carries `new_entries`; a new entry's name needs a letter or digit.
- `recipe-edit`, `ingredient-edit`: a new entry's text screens move as in adding.

## Impact

- `src/lib/add-content/` (screens, draft, choices), `src/lib/server/add-content/` (parsers, check, save), `src/lib/server/content/write.ts`, `src/lib/labels.ts`, `docs/content.md`.
- No schema change, no new dependency.

## Dependencies

`recipe-edit` (integrated). `ingredient-edit` and `recipe-delete`, built in parallel, are merged into this branch; its save writes the new entries of an edited ingredient.

## Out of scope

- Renaming, merging, deleting or reordering entries, and editing a unit's plural (`list-manage`).
- Editing and deleting ingredients or recipes themselves (`ingredient-edit`, `recipe-delete`).
- Adding values to the fixed lists (cost, diet, months, countries, allergens).
