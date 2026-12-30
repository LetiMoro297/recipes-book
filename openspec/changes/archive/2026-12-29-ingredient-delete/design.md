## Context

`recipe_ingredient.ingredient_id` references `ingredient` with `ON DELETE restrict`; the ingredient's months, origins, allergens and photo cascade. The site writes content only through `server/add-content/save.ts`. `recipe-delete` (archived `2026-12-29`) built the owner's confirmation popover, the locked deletion batch and the version series (`recipe-version.ts`). `ingredient-edit` built the version lock and the rule that an ingredient's id and name are unique among all.

## Goals / Non-Goals

**Goals:** recipes never lose a line; restoring needs no new screen.

**Non-Goals:** see "Out of scope" in `proposal.md`.

## Decisions

### A used ingredient is marked, not removed

New column `ingredient.deleted` (one `ALTER TABLE ... ADD`, no `check`: drizzle-kit would rebuild the table). The row keeps every answer, so the constraints, the backup and the name need nothing else; only the photo goes. An unused one is deleted and its children cascade. Alternative: nullable `recipe_ingredient.ingredient_id` plus a stored name, which rebuilds that table and changes every reader of lines.

### One batch, no race with a recipe save

`deleteIngredient` in `save.ts`, called by a `delete` action of `/ingredienti/[id]` with `requireOwner()`. Batch: the log entry (`delete_ingredient`) as the lock, its `user_id` null unless the ingredient exists and is not deleted; mark it if lines use it; delete its photo row; delete it if not marked. "Used" is decided by SQL inside the batch, not by an earlier read. Failure and 404 as for `deleteRecipe`.

### Every reader decides about deleted rows

| Reader | Deleted ingredients |
|---|---|
| list, ingredient cards, choices, edit of the ingredient | left out |
| ingredient page | `getIngredient` says it; the page renders only the red screen |
| recipe page and schedario | lines kept and flagged; diet, allergens, unstated ones computed without them; `missingIngredients` names them |
| existing (checks) | included, flagged |
| backup, first load | included, `deleted: true` |

`recipeDiet([])` answers `vegan` today: with nothing left it must be `none`. The card and tab carry `data-missing`, whose colours in `app.css` override `[data-diet]`.

### Kept lines in the edit

`Choices` gets an optional list `kept`: the deleted ingredients the stored recipe uses, filled only for its edit (layout data and `saveRecipeEdit`'s parse). `Choices.ingredients` stays free of them, so suggestions, matching, pending ingredients and additions need no change. `kept` is used for: the line's name, the source check of a line, the triangle, and `resolveIngredient`, which returns the kept id only when the line already holds it and the typed name is its name. Anywhere else the name makes a new ingredient, which restores it.

### The server maps a new ingredient onto a deleted one

The browser does not know deleted ingredients: it registers the new one with the id of the typed name. `checkAddition` matches it with a deleted one by `idFromName(name)` of both, gives the row the stored id and rewrites the recipe's lines to it; the ids differ only after a rename. The result's id is the stored one. Photos are matched by the draft's id before this mapping. No match means the usual rules, with deleted rows counted as taken. Alternative: send deleted ingredients to every wizard and resolve there, which touches every client rule.

### Restoring writes over the row

The row is updated (all answers, `deleted` false, a new version), children replaced. The lock against a double restore: the update writes as name a subquery that is null unless the row is still deleted, so `NOT NULL` fails the batch; the second check then finds it present and says it was just added. The restore statements sit where `contentStatements` would insert the ingredient, before the recipe lines.

### Versions

`newVersion` and `sameSeries` move to `src/lib/version.ts`, used for both kinds. Added and restored ingredients get a new series; `saveIngredientEdit` answers `undefined` (404) for a deleted ingredient or another series, before and after a failed write. `EditState.restore` already compares series.

## Risks / Trade-offs

- [A recipe saved while its new line's ingredient is being deleted] → marked: the recipe shows it missing; removed: the foreign key fails and the save answers 500, a retry 400.
- [A deleted ingredient whose recipes are all gone stays in the database, its names taken] → creating it again restores it.
- [Going back to the old version of the site] → it ignores `deleted` and shows those ingredients again, without photo.
- [Parallel `list-add`] → it also changes ingredient saving (`save.ts`, `check.ts`, `existing.ts`, `choices.ts`, the line screens, `schema.ts` log actions, `labels.ts`). Whichever merges second keeps both, regenerates its migration instead of merging it, and lets a restored ingredient use a category just created.

## Migration Plan

One added column; the deploy migrates first and the old version ignores it.
