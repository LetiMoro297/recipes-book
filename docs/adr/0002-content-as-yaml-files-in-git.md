# 0002. Content as YAML files in git, database rebuilt from them

- **Status**: Accepted
- **Date**: 2026-12-07
- **Change**: add-content-import

## Context

The owner writes recipes and ingredients herself and wants them safe, checked and easy to write. Later the site will let her add recipes by answering guided questions. Photos are optional and heavy.

## Decision

- Recipes, ingredients and the extensible lists (ingredient categories, courses, tools, units) are **YAML files committed in git**, in Italian: they are the source of truth. The database is rebuilt from them and is never edited by hand; it is only looked at.
- The files are written by hand starting from a commented template and are checked by the import against the same rules the template explains. When the site adds recipes, it will write the same files: one format for both ways of adding content.
- **Photos are not in git**: they live in `data/photos/` and are found by file name, because they are optional and heavy. Their backup is an idea on the roadmap, not decided.

## Consequences

- History, undo and backup of the content come from git, with no extra tool.
- A mistake in a file is caught and reported before it reaches the database; a file that fails the checks never changes the data the app is showing.
- Adding content means editing files and running the import: the database alone is not the place to fix or add a recipe.
- Photos are not versioned or backed up by git: losing the folder loses the photos until a backup is decided.
