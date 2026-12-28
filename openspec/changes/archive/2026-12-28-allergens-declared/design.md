## Context

Allergens are rows of `ingredient_allergen`; no row means nothing is known or there is none. `ingredient` is referenced by other tables, so it must not be rebuilt (`docs/conventions.md`).

## Goals / Non-Goals

**Goals:** three states (listed, none, not stated) kept through site, database, content files and backup.

**Non-Goals:** editing saved ingredients; any database constraint between the flag and the rows.

## Decisions

- **Flag `ingredient.no_allergens`** (boolean, not null, default false), added with `ALTER TABLE ... ADD`. Listed = has rows; none = flag; otherwise not stated. Existing data is right without a backfill.
  - Rejected: a "stated" flag (needs a backfill for ingredients with rows); a `none` row in `ingredient_allergen` (its check constraint would need that table rebuilt, and every reader would have to filter it); a new table (more queries for one bit).
  - No `check()` for it: Drizzle would rebuild the table. Check that the generated SQL is the single `ADD`.
  - Code never writes the flag with rows. If both existed, rows win on screen (the cautious side).
- **`none` is a value of the answer, not an allergen.** Draft and YAML hold `allergens: ['none']`; `allergens` of `content-codes.ts` stays the 14 codes. Import and check turn it into `allergens: []` plus `noAllergens: true` in the `Ingredient` content type, so `write.ts` inserts it with the row. A sentinel is needed because an empty list already means "blank" throughout drafts and checks.
- **Exclusivity is a property of the field** (the exclusive option), used by `checkAnswer` (error) and `ChoicesInput` (replace). The import validator and `checkAddition` enforce the same rule, keeping their verdicts equal.
- **Required only on the site.** The import keeps `allergens` optional: the backup must be able to express "not stated".
- **One pure helper** in `src/lib/` decides the state of an ingredient, used by the page, the card, the export and the recipe assembly.
- **Recipe data carries the names** of the not-stated ingredients (distinct, sorted with `byName`), computed in `assembleRecipes` from the queries it already runs (add the flag to the lines, the ingredient id to the allergen rows). No extra D1 call.
- **Warning on the index card too:** it shows the recipe's allergens, so it must not look complete when it is not.

## Risks / Trade-offs

- Every ingredient saved before without allergens reads "non indicato" and makes its recipes warn until it can be edited (`ingredient-edit`). → Accepted: it is the truth.
- The staging database already holds content and is not reloaded from the fixtures, so it shows "non indicato" where fixtures now say `[none]`. → Accepted.
