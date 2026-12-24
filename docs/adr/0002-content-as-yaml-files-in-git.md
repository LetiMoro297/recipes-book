# 0002. Content as YAML files in git, database rebuilt from them

- **Status**: Superseded by 0005
- **Date**: 2026-12-07
- **Change**: add-content-import

## Context

The owner writes recipes and ingredients by hand and wants them safe, checked and easy to write. Adding recipes from the site, through guided questions, is only an idea for later (see `docs/roadmap.md`).

## Decision

- Recipes, ingredients and the extensible lists are **YAML files committed in git**, in Italian: they are the source of truth. The database is rebuilt from them and is never edited by hand; it is only looked at.
- One format for both ways of adding content: the files are written by hand and checked by the import, and when the site adds recipes it will write the same files.

## Consequences

- History, undo and backup of the content come from git, with no extra tool.
- A mistake in a file is caught and reported before it reaches the database; a file that fails the checks never changes the data the app is showing.
- Adding content means editing files and running the import: the database alone is not the place to fix or add a recipe.
