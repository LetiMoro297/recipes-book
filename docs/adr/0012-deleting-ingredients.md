# 0012. Deleting ingredients

- **Status**: Accepted
- **Date**: 2026-12-29
- **Change**: ingredient-delete

## Context

An ingredient is shared by recipes of several people. The owner must be able to delete it, but a recipe that quietly lost an ingredient would be wrong to cook from.

## Decision

- Only the owner deletes an ingredient, after a confirmation that warns when recipes use it.
- Those recipes keep its name and are visibly marked as incomplete. Their diet and allergens count only the ingredients left, with a warning sign beside them.
- Creating an ingredient with the same name restores it in those recipes. After a rename that is the last name; the old one stays taken.

## Consequences

- Recipes are never changed by a deletion, and someone who can add can repair them.
- While an ingredient is missing, a recipe can look vegan or free of an allergen that it is not: the marks are the only protection.
- What is restored has the answers given at that moment, not the ones before the deletion.
