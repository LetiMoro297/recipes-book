## Why

An ingredient added by mistake, or no longer wanted, cannot be removed from the site. The owner needs to delete it, also one that recipes use, without those recipes silently losing it ([ADR 0012](../../../docs/adr/0012-deleting-ingredients.md)).

## What Changes

- The ingredient page shows the owner a button "Elimina"; it asks for a confirmation, with a warning inside it when recipes use the ingredient.
- An ingredient no recipe uses is removed entirely. A used one is kept hidden, without its photo, as a **deleted ingredient**: out of the list and of the wizard choices; its page is a red screen "Ingrediente mancante!".
- A recipe with a deleted ingredient keeps showing its name, has a warning at the top, computes diet and allergens from the other ingredients with a triangle "!" beside them, and is light red in the schedario.
- Editing such a recipe keeps the line, marked.
- Creating an ingredient with a deleted one's name, alone or inside a recipe, restores it with the new answers.
- A new or restored ingredient starts at a version of its own series, so an old edit cannot overwrite it.
- The deletion is logged. The backup and the first load carry deleted ingredients.

## Capabilities

### New Capabilities

- `ingredient-delete`: who can delete an ingredient, what stays, how recipes and edits show it, restoring it.

### Modified Capabilities

- `recipe-schema`: the `deleted` column and the version a new ingredient starts at.
- `recipe-page`: the missing warning, diet and allergens without deleted ingredients.
- `card-index`: allergens without deleted ingredients, the light red card and tab.
- `ingredient-page`: a deleted ingredient has its own screen.
- `photo-frame`: that screen has no frame.
- `ingredient-card`: a deleted ingredient's name opens no card.
- `ingredient-list`: deleted ingredients are not listed.
- `ingredient-edit`: an edit of a deleted ingredient is not a concurrent save.
- `site-add-wizard`: deleted ingredients and the ingredient of a line.
- `content-add-core`: deleted ingredients in the choices and the check, restored by name.
- `content-add-save`: restoring, its photo, and the versions.
- `content-files`: the `deleted` field of an ingredient file.
- `yaml-backup`: deleted ingredients are exported.
- `activity-log`: ingredient deletions are recorded.
- `browser-tests`: a flow that deletes and restores an ingredient.

## Dependencies

`ingredient-edit` and `recipe-delete` (both merged).

## Out of scope

- A list of deleted ingredients, or removing one for good after its last recipe is gone.
- Restoring in any other way than creating the same name; renaming another ingredient to a deleted one's name.
- Marking a deleted ingredient in the shopping list or among a card's ingredient names.
- Deleting list entries (`list-manage`), bulk deletion, a message after the deletion.

## Impact

- `schema.ts` and one migration; `save.ts`, `check.ts`, `existing.ts`, `choices.ts`, `stored.ts`, `catalog.ts`, the content validation, import, serializer and backup export; the ingredient and recipe pages, `IndexCard`, the schedario, the wizard's line screens; `recipe-version.ts`, `labels.ts`.
- `docs/content.md`, `content/templates/ingredient.yaml`, `docs/adr/0012`.
- No new dependency.
