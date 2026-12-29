# 0011. Deleting recipes

- **Status**: Accepted
- **Date**: 2026-12-29
- **Change**: recipe-delete

## Context

Friends and family share one recipe book. A wrong edit can be edited again, but a deleted recipe cannot be brought back from the site.

## Decision

- Only the owner deletes a recipe, also one that someone else added. The level `edit` is not enough.
- Deleting is final: the site has no undo and no bin. It asks for a confirmation first.

## Consequences

- Whoever else wants a recipe gone, its author included, has to ask the owner.
- A recipe deleted by mistake is recovered only outside the site: the database's own recovery (7 days) or the backup.
- Its address is free again: a new recipe with the same title gets it, and old links open the new one.
