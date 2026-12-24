## Context

`recipe.source` holds the free "Fonte" text. The site knows the signed-in user (`readSession`), but `App.Locals`
carries no name. Content goes in through two paths with one set of rules: the first load (`validate.ts`) and the
site save (`submit.ts` → `check.ts`, which validates the YAML of `serialize.ts`).

## Decisions

1. **Keep the `source` key and column for "Ideatore".** It already means "person, book or site", so only the
   Italian texts change. No data migration, and content files, stored drafts and the Chef's instructions stay
   valid. Renaming would touch all of them for nothing visible.

2. **`author` is a name stored on the recipe**, `text NOT NULL DEFAULT 'Letizia'`, not a reference to `user`.
   The default covers both existing rows and the first load, which runs with no user (on a new online database,
   before anyone signed in). The name is what the public export needs; it does not change when the Google name
   does, and survives the user. The activity log still says which account added what. Added columns must have no
   `check`: drizzle-kit would rebuild `recipe`, cascading over its lines, steps and photo.

3. **The save path sets the author.** It is the first name only, like the existing recipes, so the public
   export never carries surnames. `readSession` also selects the two names (no extra query) into `Locals.user`;
   `saveAddition` receives the author and sets it on the recipe row after the check. It is not part of the
   draft, the catalogue or the YAML, so a request cannot set it and the import does not accept it. How
   `yaml-backup` writes it is that change's decision.

   One pure function gives the author, first match wins (a value is usable when, trimmed, it is not empty and
   has no `@`):
   1. the Google `given_name`, whole (it may be composite, e.g. "Maria Grazia");
   2. the first word of the stored name (Google's `name`, or the email when Google has none);
   3. `Utente senza nome`.

   **The given name is stored in `user.given_name`** (nullable, no `check`: rebuilding `user` cascades to
   `session`), written at every sign-in like `name`; `name` stays for the user list. Splitting the full name
   alone would guess wrong on composite names. The invite registration inserts every column of `user` in order,
   so the column is declared last and added to that statement.

4. **One pure rule for web addresses** in `src/lib/`, used by `checkAnswer` (marked on the `link` catalogue
   field, still of kind `text`, so inputs, drafts and summary need no new kind) and by `validate.ts`. Uses the
   standard `URL` parser. Only `http`/`https`: the value becomes an `href`, which Svelte does not sanitise.
   The wizard's input for it asks for the address keyboard (`inputmode="url"`), staying `type="text"`.

5. **Migration with `npm run db:generate`**: three `ADD` columns (two on `recipe`, one on `user`); only
   additions, so drizzle-kit asks no interactive question.

## Risks

- Sessions last a year, so users already signed in have no given name until they sign in again: they get the
  first word of their name. The same applies when Google sends none; an account written surname first would
  then give the surname. Accepted: it is rare.
- A recipe draft already stored in a browser stays valid: the new field is optional.
