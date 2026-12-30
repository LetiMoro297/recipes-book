# 0013. Managing the lists

- **Status**: Accepted
- **Date**: 2026-12-29
- **Change**: list-manage

## Context

Courses, ingredient categories, units and tools are shared by everybody's recipes, and whoever can add content can add entries to them. Typos and near-duplicates pile up, and someone has to tidy them.

## Decision

- Only the owner renames, merges, deletes and reorders entries. There is no user level for it.
- A change applies to every recipe and ingredient that uses the entry, whoever added them.
- An entry in use is never just removed: the owner chooses the one that takes its place. Merging two entries is the same thing.
- It is final: no undo.

## Consequences

- No recipe is left without a course, or an ingredient without a category.
- Whoever else finds a typo in a list has to ask the owner.
- Replacing a unit does not convert quantities: the owner has to choose one of the same size.
