## Why

Anyone who can add content can also add courses, categories, units and tools (`list-add`), so typos and near-duplicates end up in the lists, and nothing on the site can fix them. The owner needs to keep the lists tidy without touching the database ([ADR 0013](../../../docs/adr/0013-managing-the-lists.md)).

## What Changes

- A page "Gestione" (`/gestione`), for the owner only, with the menu entry "Gestione elenchi". It shows the four lists and how many recipes or ingredients use each entry.
- Each entry has its own page, where the owner:
  - renames it, and for a unit changes, adds or removes the plural;
  - deletes it: at once, after a confirmation, if nothing uses it; otherwise by choosing the entry that takes its place. **This is also how two entries are merged**: the deleted one's uses pass to the chosen one.
- Courses and categories can be moved up and down; the wizard offers them in that order. Units and tools stay alphabetical.
- Renames and deletions are logged.

## Capabilities

### New Capabilities

- `list-management`: who manages the four lists and how: the page, renaming, deleting with or without a replacement, reordering, effect on open drafts.

### Modified Capabilities

- `site-menu`: the owner's menu has "Gestione elenchi".
- `back-button`: an entry's page goes back to `/gestione`.
- `content-add-core`: the wizard's courses and categories come in the stored order, no longer the file's.
- `yaml-backup`: a loaded copy keeps the order of the exported content, not the numbers of the positions.
- `activity-log`: renames and deletions of entries are recorded.
- `browser-tests`: a flow that renames, reorders and merges.

## Dependencies

`list-add` and `ingredient-delete` (both merged).

## Out of scope

- Adding entries from "Gestione": they are added from the wizard.
- Converting quantities when a unit replaces another, or removing the unit from the lines that use it.
- Listing which recipes or ingredients use an entry; bulk operations; undo.
- A new user level; managing the fixed lists (cost, diet, months, countries, allergens).

## Impact

- New: `src/routes/gestione/`, a server module for the lists, its tests, `docs/adr/0013`.
- Changed: `new-entries.ts`, `choices.ts` (server), `schema.ts` (log actions, type only), `site-menu.ts`, `urls.ts`, `params.ts`, `labels.ts`, `docs/content.md`, `docs/manual-steps.md`.
- No migration, no new dependency.
