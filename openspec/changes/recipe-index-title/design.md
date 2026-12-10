## Context

Recipe files are checked by `validate.ts` (`recipe()`), which reads each field with the helpers of `reader.ts` (`fields`, `text`, `bad`) and returns a `Recipe` (`types.ts`). `write.ts` inserts the recipe row by spreading the `Recipe` minus its child lists, so a new optional property of `Recipe` whose name matches a column of `recipe` is stored with no change to `write.ts`. The database is changed only through `schema.ts` plus a generated migration. `card-index` (next change) needs, for each recipe, the index key (to sort), its letter (to file) and the index part of the title (to bold it).

## Goals / Non-Goals

**Goals:**
- Store the minimum `card-index` needs, and one definition of the key and its letter shared by the import and the UI.

**Non-Goals:**
- Sorting or reading the key in `catalog.ts` or any page (that is `card-index`).
- A database `CHECK` on `index_title` (the import checks it, as it checks ids and references).

## Decisions

### Store `index_title` as written, nullable; derive key and letter

The `recipe` table gets one nullable text column `index_title` (Drizzle property `indexTitle`), holding the trimmed field or null. The key and the letter are not stored: they are pure functions of `title` and `index_title`, so storing them would duplicate data that can go stale. `card-index` bolds the first occurrence of `index_title` in `title`: the exact (case-sensitive) substring rule guarantees it is found.

Alternatives: storing an `index_key` or `index_letter` column (redundant, and the letter rule would live in two places); storing the start offset of the part (fragile, and not something the author writes).

### Exact substring, compared after trimming

`title.includes(indexTitle)`, both already trimmed by `text()`. Case-sensitive and accent-sensitive, so the bold part in `card-index` is exactly what the author wrote in the title. A case-insensitive match would need the UI to map positions between folded and original text.

### Shared module `src/lib/index-key.ts`

Outside `server/`, so the card index page can use it client-side too. Two pure functions:
- `indexKey(title: string, indexTitle?: string | null): string`: `indexTitle` when it is a non-empty string, else `title`.
- `indexLetter(key: string): string | undefined`: decompose the key with `normalize('NFD')`, take its first character, upper-case it; return it when it matches `/^[A-Z]$/`, else `undefined`.

NFD splits an accented letter into the base letter plus combining marks, so the first character is the base letter (`É` → `E`); characters with no decomposition (`Œ`, `ß`, digits, punctuation) do not match and give `undefined`. No library is needed.

### Validation in `recipe()` of `validate.ts`

Add `index_title: false` to the recipe field spec and `indexTitle: text(ctx, m.index_title)` to the value. Then, when the title is a valid text:
1. If `index_title` was written and is valid text but `!title.includes(indexTitle)`: `bad(ctx, m.index_title, …)` with a message naming both texts, e.g. `'aglio olio' is not a part of the title 'Pasta aglio e olio': copy it from the title (same case and accents)`. Skip step 2.
2. Otherwise, if `indexLetter(indexKey(title, indexTitle))` is `undefined`: `bad()` on `m.index_title` when written, else on `m.title`, e.g. `must start with a letter A-Z (accented letters count): write numbers in words, e.g. 'Quattro formaggi'`.

`bad()` prefixes the field name (`index_title …` / `title …`). `Recipe` in `types.ts` gains `indexTitle?: string`.

### Migration name

`npm run db:generate -- --name add_recipe_index_title`, following `0002_add_unit_plural.sql`. Expected SQL: one `ALTER TABLE \`recipe\` ADD \`index_title\` text;`.

## Risks / Trade-offs

- [An author writes `index_title` in another case than the title] → the error message says to copy it from the title.
- [Titles that start with a quote or an apostrophe (`'Nduja`) are rejected] → the human's rule; the author writes an `index_title` without the leading character (`index_title: Nduja e patate` for the title `'Nduja e patate`), which is a part of the title.

## Migration Plan

The migration adds a nullable column; existing rows get null and the next import fills it. Rollback: revert the change (the column is unused by the app until `card-index`).
