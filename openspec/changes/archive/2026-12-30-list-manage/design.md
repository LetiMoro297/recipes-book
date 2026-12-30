## Context

The four lists are tables; recipes and ingredients refer to them by id, with `ON DELETE restrict` (`recipe.course_id`, `ingredient.category_id`, `recipe_ingredient.unit_id`, `recipe_tool.tool_id`). `course` and `ingredient_category` have a `position` that is neither unique nor without gaps. `new-entries.ts` holds the cleaning and matching rules of `list-add`. `/utenti` is the model of an owner page made of plain forms; `recipe-delete` built the confirmation popover and the log entry used as a lock.

## Goals / Non-Goals

**Goals:** the same rules for a name whether it is typed in the wizard or here; no way to lose a use of an entry.

**Non-Goals:** no change to the wizard's flow or to the schema's tables.

## Decisions

### Merging is deleting with a replacement
Both leave one entry with the uses of two, so there is one operation, one button and one confirmation, whose label names both. To merge under a third name, rename the entry that stays. Alternative: a separate "Unisci" form, which would do the same thing with a second set of texts, checks and tests.

### One page for the lists, one per entry
`/gestione` lists and reorders; `/gestione/[list]/[id]` renames and deletes. Rows stay short at 360 px and a refused form has room for its error. The path words (`portate`, `categorie`, `unita`, `strumenti`) map to the `EntrySource` keys in `urls.ts`, with a matcher in `params.ts`. Alternative: every form on one page, i.e. a form and a popover for each of dozens of entries.

Everything is plain forms, as in `/utenti`. The move form is enhanced, so that the page does not scroll and the focus stays on the pressed button; its action carries the list's anchor for when there is no JavaScript.

### One server module for the lists
`src/lib/server/lists.ts`: read the lists with their uses, one entry with its list, rename, delete, move. A single table maps each source to its table and to the column that refers to it, so the operations are written once. Counts are of distinct recipes or ingredients, computed by SQL. Each page reads with one batch.

### Names: the rules of `new-entries.ts`
The check for an equal entry is added there, next to `resolveEntry`, on the list **without the entry itself**. It compares name and plural with names and plurals of the others, both ways: stricter than the wizard, which only looks a typed name up, because here a plural can change too. The id never changes: it is internal for the lists (no address outside `/gestione`), and `list-entries` ("Same id, different name") already lets a new entry take the old name.

### Deleting: one batch, decided by the database
Order of the statements:
1. the log entry as the lock: its `user_id` is null unless the entry exists, as in `deleteRecipe`;
2. with a replacement, for tools only: in the recipes with both, delete the later of the two rows (`recipe_tool` is unique on recipe and tool);
3. with a replacement: move the references to it;
4. delete the entry.

Without a replacement, a use that appeared in the meantime makes the foreign key fail at 4, which undoes everything; a replacement deleted in the meantime fails at 3. After a failure the state is read again to tell 404, 400 and 500 apart. Gaps left in `recipe_tool.position` are harmless: readers only sort by it.

### Moving: rewrite the positions
Read the list in order (position, then id), swap two neighbours, and write the index of every entry whose position differs. Swapping two stored values would do nothing on equal positions. `readChoices` sorts by id after position too, so that both pages agree.

### Versions do not grow
A replacement changes recipes and ingredients but not their `version`. Growing it would refuse every open edit with a conflict and make people redo their changes. It is not needed: a stale edit still names the deleted id, which the parsers of `submit.ts` already refuse on its question. If the entry goes between the parse and the write of a save, the foreign key fails the batch: the generic error, and a retry names the question.

### Log
Two actions, `rename_entry` and `delete_entry`; the column has no `check`, so no migration. `detail` is `<source>/<id>`, plus `><id>` for a replacement. Moves are not logged: they change no content and can be undone.

## Deleted ingredients

A deleted ingredient keeps its row and its category. The operations need nothing for it: a replacement moves every row, hidden ones included, and the foreign key protects them. Only the use count tells them apart ("In 2 ingredienti, di cui 1 eliminato"): without them, a category would look unused and yet refuse to be deleted.

The confirmation is `ConfirmDelete.svelte` of `ingredient-delete`, with its own button label and a slot for the replacement.

## Risks / Trade-offs

- [A wrong merge cannot be undone] → the confirmation says so and gives the number of recipes; the database's own recovery (7 days) or the backup remain.
- [A unit replaced by one of another size makes quantities wrong] → "Le quantità non cambiano." in the confirmation.
- [The backup of a list emptied by the owner cannot be loaded: the import wants an entry in each list] → the backup is a copy to read, and nothing imports it (ADR 0007).
- [An open wizard page still offers a deleted entry until it is reloaded] → the save refuses it on its question.
- [Two entries already equal under the matching rule, from the first load] → neither can be saved again under its name, but they can be merged, which is the fix.
