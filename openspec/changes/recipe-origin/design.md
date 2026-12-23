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

3. **The save path sets the author.** `readSession` also selects `name` (no extra query) into `Locals.user`;
   `saveAddition` receives it and sets it on the recipe row after the check, applying the no-email rule. It is
   not part of the draft, the catalogue or the YAML, so a request cannot set it and the import does not accept
   it. How `yaml-backup` writes it is that change's decision.

4. **One pure rule for web addresses** in `src/lib/`, used by `checkAnswer` (marked on the `link` catalogue
   field, still of kind `text`, so inputs, drafts and summary need no new kind) and by `validate.ts`. Uses the
   standard `URL` parser. Only `http`/`https`: the value becomes an `href`, which Svelte does not sanitise.
   The wizard's input for it asks for the address keyboard (`inputmode="url"`), staying `type="text"`.

5. **Migration with `npm run db:generate`**: two `ADD` columns; only additions, so drizzle-kit asks no
   interactive question.

## Risks

- A Google name is usually name and surname, so new recipes read "Letizia Moro" next to "Letizia" on the old
  ones. Accepted unless the human says otherwise; the old value is one migration default.
- A recipe draft already stored in a browser stays valid: the new field is optional.
