## Why

A saved ingredient can never be corrected: a wrong diet or a missing allergen stays, and shows on every recipe that uses it.

## What Changes

- Who has the level `edit`, and the owner, sees "Modifica" on every ingredient page.
- It opens the wizard's summary filled with the ingredient. Each answer is changed on the same screen used to add it.
- The photo can be added, replaced or removed.
- The address of the ingredient never changes, even with another name. Recipes using it show the new data at once.
- A new name is refused when it can be confused with another ingredient's, in an edit and when adding.
- A save is refused with a warning when the ingredient was saved by someone else in the meantime.
- Changes not saved yet stay in the browser until they are saved or cancelled.
- The activity log records who edited an ingredient.

Out of scope: deleting ingredients (`ingredient-delete`) or recipes (`recipe-delete`); new categories from the wizard (`list-add`); renaming or merging list entries (`list-manage`); merging two ingredients or two concurrent edits; history or undo; showing who edited; a "Modifica" link on the ingredient card or list.

## Depends on

`recipe-edit` (integrated).

## Capabilities

### New Capabilities

- `ingredient-edit`: who can edit ingredients, the screens, the unsaved changes, the save, the photo and the concurrent save.

### Modified Capabilities

- `recipe-edit`: the edit addresses serve ingredients too.
- `ingredient-page`: the link "Modifica".
- `user-levels`: `edit` allows editing ingredients.
- `recipe-schema`: an ingredient has a version.
- `activity-log`: edits of ingredients are recorded.
- `content-add-core`: a name must not be confusable with another ingredient's.
- `site-add-wizard`: the one write seam covers this edit (wording).
- `site-urls`: the paths of editing an ingredient.
- `back-button`: from an edit screen to the ingredient.
- `browser-tests`: the edit flow of an ingredient.

## Impact

One migration adding a column to `ingredient`; the edit routes under `/modifica`, the edit state's pages and the summary, now for both kinds; the server's check, draft-from-rows and save; the ingredient page; the backup export (shared draft function); `docs/content.md`, `docs/manual-steps.md`; ADR 0010. No new dependency.
