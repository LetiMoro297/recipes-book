## Why

The coming card index (`card-index`, `/schedario`) files recipes A–Z, like a paper recipe box. Many titles start with a generic word ("Pasta aglio e olio" belongs under A, not P), so a recipe needs an optional index part of its title, and every recipe needs a key that starts with a letter so it has a divider to go behind.

## What Changes

- New optional recipe field `index_title`: the part of the `title` the recipe is filed under (`title: Pasta aglio e olio`, `index_title: aglio e olio`). It must be a part (substring) of the title, written exactly as in the title; otherwise the import fails with an error.
- **Index key** of a recipe: its `index_title` when written, else its `title`. Recipes are sorted and filed by it (by `card-index`).
- The index key must start with a letter A–Z once accents are folded to the base letter (`À` → `A`, `é` → `E`) and case is ignored. A key starting with a digit or any other character is an import error: numbers are written in words ("Quattro formaggi", not "4 formaggi"). There is no "#" divider for other starts.
- The `recipe` table stores `index_title` as written (null when absent); a shared pure function gives the index key and its letter, for the import now and for `card-index` later.
- The recipe template and `README.md` (content format) explain the field and the letter rule.
- Existing content still imports: the only recipe, `pasta-aglio-olio` (title "Pasta aglio e olio"), starts with a letter. No content file is changed.

Out of scope: any UI (the card index, the bold index part, sorting on any page), adding `index_title` to existing recipes, an ADR (the reason for the A–Z dividers goes into ADR 0003 with `card-index`).

## Dependencies

None. `card-index` depends on this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-files`: the recipe file gains the optional `index_title` field; new requirement "Recipe index key" (key and its letter).
- `content-import`: new requirement "Index title checks" (substring rule and letter rule, with their errors).
- `recipe-schema`: the `recipe` table gains the optional `index_title` column.

## Impact

- `src/lib/index-key.ts` (new, shared by server and client) and its unit test.
- `src/lib/server/db/schema.ts` and a new migration in `drizzle/`.
- `src/lib/server/content/validate.ts`, `types.ts` and their tests; `write.ts` needs no change (the field is carried by the recipe row).
- `content/templates/recipe.yaml`, `src/lib/server/content/templates.test.ts`, `README.md`.
