## Why

Many recipes have parts ("Per l'impasto", "Per la crema") and phases ("Cottura"). Today ingredient lines and steps are flat lists, so the parts cannot be told apart. Optional groups let the author name them, and the recipe page shows them.

## What Changes

- An ingredient line gains the optional field `group` (free non-empty text).
- A step can be written as a mapping with `group` and `text` instead of a plain text.
- Groups are **all or none**, separately for ingredient lines and for steps: when one line of a recipe has a group every line needs one, and the same for steps. Ingredient and step groups are independent: a recipe may group only its steps, and step group names may differ from ingredient ones ("Cottura"). Groups need not be consecutive, and the same ingredient may appear in several groups.
- The import checks the new fields and the all-or-none rule, with an error on the line of each offending line or step.
- `recipe_ingredient` and `recipe_step` gain a nullable `group_name` column, through a generated migration.
- Recipe page:
  - ingredients: the group name is a subheading before the first line of the group and again whenever the group of a line differs from the previous line's;
  - steps: the group name appears in bold above a step only when it differs from the previous step's group (groups A A B A → "A" 1 2, "B" 3, "A" 4); the numbering stays continuous across groups.
- The recipe template and `README.md` (content format, manual steps) explain groups.
- To keep `openspec validate --strict` passing, the long requirements this change touches ("Recipe file" and "Templates" of `content-files`) are split into shorter ones with no loss of information.
- Existing content still imports unchanged: no group is required.

Out of scope: groups on the index card (it keeps listing each ingredient once) or on any page other than the recipe page; the shopping list (`shopping-list`, which will read the ingredient groups); adding groups to existing recipes; shortening requirements this change does not touch (`shorten-spec-requirements`).

## Dependencies

None. `shopping-list` depends on this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-files`: "Recipe file" shortened, with optional fields, ingredient lines and steps moved to new requirements "Recipe optional fields", "Recipe ingredient lines" and "Recipe steps" (the last two add `group` and the step mapping); new requirement "Recipe groups" (all or none, independent, free text); "Templates" shortened, also covering groups, with its import rule moved to the new "Templates import as they are".
- `content-import`: new requirement "Group checks".
- `recipe-schema`: new requirement "Group column" (`group_name` in `recipe_ingredient` and `recipe_step`).
- `recipe-page`: new requirement "Ingredient groups"; "Steps" gains the group names and the continuous numbering.

## Impact

- `src/lib/server/db/schema.ts`, a new migration in `drizzle/`, `schema.test.ts`.
- `src/lib/server/content/types.ts`, `validate.ts`, `write.ts` and their tests; `templates.test.ts`.
- `src/lib/server/catalog.ts` (each ingredient line and step carries its group) and its test.
- `src/lib/recipe-view.ts` (a pure function splitting a list into runs of the same group) and its test.
- `src/routes/ricette/[id]/+page.svelte`, its test, `e2e/recipe-page.spec.ts`, `e2e/support.ts`.
- `content/templates/recipe.yaml`, `README.md`.
