## Why

A recipe added by mistake, or no longer wanted, cannot be removed from the site. The owner needs to delete it ([ADR 0011](../../../docs/adr/0011-deleting-recipes.md)).

## What Changes

- The recipe page shows the owner a button "Elimina" at its end.
- It asks for a confirmation; confirming deletes the recipe for good and opens the schedario.
- The deletion removes the recipe with its tools, ingredient lines, steps and photo, and adds one entry to the activity log. All or nothing.
- Saving an edit of a recipe deleted in the meantime answers HTTP 404, also when a new recipe took its address; its unsaved changes are not restored onto the new one.
- A recipe added from the site starts at a version of its own series, which tells it from an earlier one at the same address.

## Capabilities

### New Capabilities

- `recipe-delete`: who can delete a recipe, the confirmation, what is removed, and edits left open.

### Modified Capabilities

- `activity-log`: deletions are recorded.
- `browser-tests`: a flow that deletes a recipe.
- `recipe-schema`: the version a new recipe starts at.
- `content-add-save`: that version differs from the first load's.
- `recipe-edit`: when unsaved changes are dropped, and a deleted recipe is not a concurrent save.

## Dependencies

`recipe-edit` (integrated).

## Out of scope

- Undo, bin or restore from the site.
- Deleting ingredients (`ingredient-delete`), list entries (`list-manage`) or users.
- Removing the ingredients, courses or tools that only the deleted recipe used.
- A delete button anywhere but the recipe page, or deleting several recipes at once.
- A message on the schedario after the deletion.

## Impact

- `src/routes/ricette/[id]/` (action, button, confirmation), a delete function in `src/lib/server/`, `save.ts` (deleted while saving, the version of a new recipe), `wizard-state.svelte.ts` (old drafts), the activity `action` values, `labels.ts`, `draft-store.ts`.
- No schema migration, no new dependency.
- `docs/content.md`.
