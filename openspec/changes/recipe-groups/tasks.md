## 1. Database

- [x] 1.1 Two generated migrations, as in design.md ("A group is a nullable text on each row"), both left unedited. First, in `src/lib/server/db/schema.ts` add `group: text('group_name')` to `recipeIngredient` (after `note`) and `recipeStep` (after `text`), without checks, and run `npm run db:generate -- --name add_recipe_groups`: `drizzle/0004_add_recipe_groups.sql` holds only the two `ALTER TABLE … ADD`. Then add the two checks and run `npm run db:generate -- --name add_recipe_group_checks` → `drizzle/0005_add_recipe_group_checks.sql`. `npm run db:migrate` on a new database succeeds; `npm run db:generate` again reports no change. Commit both SQL files, their snapshots and `_journal.json` as generated
- [x] 1.2 In `src/lib/server/db/schema.test.ts` add one test per scenario of recipe-schema "Group column" except the last two; run them: they pass
- [x] 1.3 In `src/lib/server/db/migrate.test.ts` add the test of design.md ("Tests", migration on existing rows) for scenario "Migrated database"; it passes

## 2. Import

- [x] 2.1 In `src/lib/server/content/types.ts` add `group?: string` to `RecipeLine` and change `Recipe.steps` to `{ text: string; group?: string }[]`
- [x] 2.2 In `recipe()` of `src/lib/server/content/validate.ts` read the line `group` and the two step forms, then apply the all-or-none checks, as in design.md ("YAML shape")
- [x] 2.3 In `src/lib/server/content/write.ts` store `group_name` for lines and steps (null without a group)
- [x] 2.4 In `src/lib/server/content/validate.test.ts` add one test per scenario of content-import "Group checks" (path, line and a distinctive word of each error) and of content-files "Recipe ingredient lines", "Recipe steps" and "Recipe groups" (and "Optional fields kept" of "Recipe optional fields" if no existing test covers it); keep the existing "Unquoted colon in a step" test passing. In `write.test.ts` check stored groups (`Impasto`, `Crema`, null). Run `npm run test:unit`: all pass
- [x] 2.5 Run `npm run content:import` on the repository content: it succeeds (scenario "Existing content imports")

## 3. Template and content docs

- [x] 3.1 In `content/templates/recipe.yaml`: in the ingredient-line comment add `group` (optional; free text such as `Impasto`; when one line has a group every line needs one; the same ingredient may be in several groups) and a commented `# group: Impasto` under the active line; in the steps comment explain that steps may have groups independent from the ingredient ones (e.g. `Cottura`), written then as `group` + `text` on every step, followed by a commented grouped example of the two template steps that can replace the active `steps` block
- [x] 3.2 In `src/lib/server/content/templates.test.ts` add `group` and `text` to the field names of "explain every field" and a test for scenario "Grouped example imports" (uncomment the line `group` and swap in the grouped steps, then import); all pass
- [x] 3.3 In `README.md`, section "Content", add after the "Index title" bullet a bullet "**Groups**": optional `group` on ingredient lines and on steps (then written as `group` + `text`), all or none per list, independent, free text, may repeat non-consecutively; the page shows the name where the group changes, step numbering continuous

## 4. Recipe page

- [ ] 4.1 In `src/lib/recipe-view.ts` add `groupRuns` as in design.md ("One pure helper for runs"), with unit tests in `recipe-view.test.ts`: no groups (one run, `group: null`, `start: 0`); groups A A B A (runs A[0,1] start 0, B[2] start 2, A[3] start 3); `Impasto` then `impasto` are two runs
- [ ] 4.2 In `getRecipe` (`src/lib/server/catalog.ts`) return `group` on each ingredient and `steps` as `{ text, group }[]`; update `catalog.test.ts` (groups in written order, null without); `listCards` output is unchanged (its tests still pass)
- [ ] 4.3 In `src/routes/ricette/[id]/+page.svelte` render ingredient runs and step runs as in design.md ("Page markup"), styled with the custom properties of `src/app.css`. In the route's `page.test.ts` cover recipe-page scenarios "Steps in order", "Group shown when it changes", "Numbering continues across groups", both "Group names are text", "Subheadings", "Group back after another", "Same ingredient in two groups", "No groups"; all pass
- [ ] 4.4 In `e2e/support.ts` let a recipe's lines have `group` and its steps be `{ group, text }`; in `e2e/recipe-page.spec.ts` add one grouped recipe checked over HTTP for "Group shown when it changes", "Numbering continues across groups" and "Subheadings". Run `npm run test:e2e -- e2e/recipe-page.spec.ts`: it passes
- [x] 4.5 In `README.md`, "Manual steps" → "Recipe page", add a bullet "**Groups**" for scenario "Groups look (manual)": give a recipe ingredient groups and step groups A A B A, open it at 360 and 1280 px; the subheadings and bold names stand out, the steps read 1–4 with "A" shown twice, the numbers aligned with their text

## 5. Checks

- [ ] 5.1 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
