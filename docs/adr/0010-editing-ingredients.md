# 0010. Editing ingredients

- **Status**: Accepted
- **Date**: 2026-12-29
- **Change**: ingredient-edit

## Context

An ingredient is shared by every recipe that uses it, whoever added those recipes. A mistake in it, an allergen most of all, has to be correctable.

## Decision

Ingredients are edited under the same rules as recipes ([0009](0009-editing-recipes.md)): same people, fixed address, concurrent save refused. A correction applies to every recipe that uses the ingredient, past ones included.

## Consequences

- Who can edit changes what other people's recipes say: name, diet, allergens.
- A renamed ingredient keeps its old address, so no new ingredient can take the old name.
