## Why

A recipe saved from the site can never be corrected: a typo, a wrong quantity or a missing photo stays. The level `edit` already exists but allows nothing more than `add`.

## What Changes

- Who has the level `edit`, and the owner, sees "Modifica" on every recipe page.
- It opens the wizard's summary filled with the recipe. Each answer is changed on the same screen used to add it, which then returns to the summary. New ingredients can be created on the way, as when adding.
- The photo can be added, replaced or removed.
- The address of the recipe never changes, even with another title, and its author stays.
- If the recipe was saved by someone else in the meantime, the save is refused with a warning and nothing is overwritten.
- Changes not saved yet stay in the browser until they are saved or cancelled.
- The activity log records who edited a recipe.

Out of scope: editing ingredients (`ingredient-edit`); deleting recipes (`recipe-delete`) or ingredients (`ingredient-delete`); new list entries from the wizard (`list-add`); merging two concurrent edits; history or undo of an edit; showing who edited a recipe; a rule against two recipes with the same title.

## Depends on

`synthetic-content` (integrated).

## Capabilities

### New Capabilities

- `recipe-edit`: who can edit, the edit screens, the unsaved changes, the save, the photo and the concurrent save.

### Modified Capabilities

- `user-levels`: `edit` allows editing.
- `recipe-page`: the link "Modifica".
- `recipe-schema`: a recipe has a version.
- `activity-log`: edits are recorded.
- `content-add-core`: the rule on existing ids is about additions only.
- `content-add-save`: the rule against overwriting is about additions only (wording).
- `site-add-wizard`: the one write seam covers editing too (wording).
- `site-urls`: the paths of editing.
- `back-button`: from an edit screen to the recipe.
- `yaml-backup`: a photo removed while the backup runs.
- `browser-tests`: the edit flow.

## Impact

One migration adding a column to `recipe`; the session's rights; the wizard's flow, state, summary, photo section and pages, shared by adding and editing; new routes under `/modifica`; the server's check and save; the recipe page; the backup export; `docs/content.md`, `docs/conventions.md`, `docs/manual-steps.md`; ADR 0009. No new dependency.
