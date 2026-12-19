## Context

`recipe()` in `src/lib/server/content/validate.ts` reads each recipe with the helpers of `reader.ts` (`fields`, `items`, `text`, `bad`) and returns a `Recipe` (`types.ts`) whose `lines` and `steps` (`string[]`) `write.ts` inserts with their positions. `getRecipe` in `src/lib/server/catalog.ts` returns `ingredients` (flat, in order) and `steps` (`string[]`) to `src/routes/ricette/[id]/+page.svelte`, which renders one `<ul class="ingredients">` and one `<ol class="steps">`. `listCards` reuses `getRecipe` and keeps only the ingredient names (`cardIngredients`). Pure view helpers live in `src/lib/recipe-view.ts`.

## Goals / Non-Goals

**Goals:**
- One rule for both lists: a group name is shown where a run of the same group starts.
- Ingredient groups easy to read for `shopping-list`: every line of `getRecipe(...).ingredients` carries its `group`.

**Non-Goals:**
- A `group` table or group ordering: a group is only a text on each row.
- A database check of "all or none" (the import enforces it, as it enforces "at least one line").
- Any change to the index card (`cardIngredients` ignores the new field).

## Decisions

### A group is a nullable text on each row

`recipe_ingredient` and `recipe_step` get `group_name` (`text`, nullable), Drizzle property `group`, with a table check `group_name IS NULL OR length(trim(group_name)) > 0` (named `recipe_ingredient_group_name_check`, `recipe_step_group_name_check`, like the existing checks). The column is called `group_name` because `GROUP` is an SQL keyword. Two generated migrations, both left unedited:
1. the two columns without the checks: `npm run db:generate -- --name add_recipe_groups` → `drizzle/0004_add_recipe_groups.sql` (plain `ALTER TABLE … ADD`);
2. then the checks: `npm run db:generate -- --name add_recipe_group_checks` → `drizzle/0005_add_recipe_group_checks.sql` (drizzle-kit rebuilds both tables: `__new_…`, copy, drop, rename).

Reason: for table-level checks drizzle-kit rebuilds the tables, and a single migration's copy statement reads `group_name` from old tables that lack it (`no such column: "group_name"`); once 0004 has added the column the rebuild is safe. Both are tested on a database that already holds rows (scenario "Migrated database").

Alternatives: a `recipe_group` table with ids and a foreign key (more joins, and the human wants free text with repeated, non-consecutive groups, so a group has no identity beyond its text); a nested YAML shape (`ingredients: [{group, lines: […]}]`), rejected because the agreed format is a `group` on every line ("all lines or none") and steps may return to an earlier group.

### YAML shape

- Ingredient line: `group: false` added to its field spec; `group: text(ctx, l?.group)`.
- Step: an item that is a YAML mapping **with a `group` or `text` key** is read with `fields(ctx, entry, { group: true, text: true })`; any other item goes through `text(ctx, f)` as today. So `- Mescolare: poi aggiungere il sale` (a mapping with neither key) keeps the existing "must be a text … put the text in quotes" error, while `{group: Impasto}` reports the missing `text` and `{group, text, nota}` the unknown `nota`.
- All or none, after reading the list: if some line has a group, `bad()` on each line without one (`needs a group: when one ingredient line has a group, every line needs one`); if some step is a mapping, `bad()` on each plain-text step (`needs a group: when one step has a group, every step is written with group and text`). The line is the one of the offending item node.

`types.ts`: `RecipeLine` gains `group?: string`; `Recipe.steps` becomes `{ text: string; group?: string }[]`. `write.ts` inserts `group: line.group ?? null` and `{ text, group: step.group ?? null }`.

### Read model

`getRecipe` adds `group: recipeIngredient.group` to each ingredient and returns `steps` as `{ text, group }[]` (`group: string | null`). This flat shape is what `shopping-list` will consume (it aggregates over all lines and may label by group) and what the page splits into runs.

### One pure helper for runs

`src/lib/recipe-view.ts` gets:

```ts
groupRuns<T extends { group: string | null }>(items: T[]): { group: string | null; start: number; items: T[] }[]
```

It splits `items` into maximal runs of consecutive items with the identical `group` (`===`, so `Impasto` ≠ `impasto`); `start` is the index of the run's first item. Without groups it returns one run with `group: null`, so the page needs no separate ungrouped branch.

### Page markup

- Ingredients: for each run, `{#if run.group !== null}<h3>{run.group}</h3>{/if}` then a `<ul class="ingredients">` with its lines, rendered exactly as today (same `amount()`, so rescaling covers every line).
- Steps: for each run, `{#if run.group !== null}<p class="step-group"><strong>{run.group}</strong></p>{/if}` then `<ol class="steps" start={run.start + 1}>`. Several `<ol>` with `start` keep the browser's numbering continuous with and without JavaScript, and the number stays aligned with the step text (a group name inside an `<li>` would take the marker's line). A `<p><strong>` rather than a heading because the human asked for the name in bold above the step, not a heading level; ingredient groups are subheadings, hence `h3` under the `h2` "Ingredienti".
- Styles in the page's `<style>`, using the custom properties of `src/app.css`; the gap before a run's group name visibly separates runs.

### Tests

- Unit: `groupRuns` (no groups, A A B A, `start` values, case-sensitive); `validate.test.ts` per scenario of "Group checks" and "Recipe ingredient lines"/"Recipe steps"/"Recipe groups"; `write.test.ts` (groups stored, null without); `schema.test.ts` (check constraint, nullable); `catalog.test.ts` (groups returned in order); `templates.test.ts` (field names, grouped example imports); `page.test.ts` of the recipe route (markup: `h3`, `<strong>`, `start`, escaping).
- Migration on existing rows: in `migrate.test.ts`, migrate a database with a copy of `drizzle/` whose `meta/_journal.json` stops at `0003`, insert a recipe with a line and a step, then migrate with the real folder (0004 and 0005): rows kept, `group_name` null.
- E2E: `e2e/recipe-page.spec.ts` gets one grouped recipe covering "Group shown when it changes", "Numbering continues across groups" and "Subheadings" over HTTP; `e2e/support.ts` lets a recipe's lines carry a `group` and its steps be `{ group, text }`.

## Risks / Trade-offs

- [Typos split a group: `Impasto` vs `Impasto ` is trimmed, but `Impasto` vs `impasto` shows the name again] → visible on the page; the author fixes the file. Case-insensitive matching would hide which spelling is shown.
- [drizzle-kit recreates `recipe_ingredient` and `recipe_step` in 0005] → the recreate copies rows, the column already existing from 0004; the migration test on a populated database guards it, and the import rewrites both tables at every start anyway.
- [`steps` changes shape in `getRecipe`] → its only consumer besides the page is `listCards`, which does not read steps; `svelte-check` catches any other use.

## Migration Plan

`npm start`, `npm run dev` and `npm run site` apply the two migrations before the import, as for every migration. Rollback: revert the change and delete `data/recipes.db`; the import rebuilds it from `content/`.
