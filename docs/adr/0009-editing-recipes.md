# 0009. Editing recipes

- **Status**: Accepted
- **Date**: 2026-12-28
- **Change**: recipe-edit

## Context

Friends and family share one recipe book, where links to a recipe may already be saved or shared. Saved recipes need corrections, and more than one person may correct them.

## Decision

- Who has the level `edit`, and the owner, can edit every recipe, not only their own.
- The address of a recipe never changes, even when its title does.
- The author stays who added the recipe, whoever edits it.
- When two people edit the same recipe, the second save is refused with a warning. Nothing is merged.

## Consequences

- Links already shared keep working, but an address may no longer match the title.
- A new recipe cannot take the title that a renamed recipe had when it was added.
- The site does not show who edited a recipe: only the activity log knows.
- The person refused has to make their changes again.
