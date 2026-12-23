## Why

A recipe has one free "Fonte" text, which mixes who invented it with where it was found, and nothing says who
added it to the book. Now that several people can add, each recipe needs its author, its inventor and, when it
exists, a link to the original page. Recipes will also be exported to a public repository (`yaml-backup`), which
needs these values.

## What Changes

- **Autore**: every recipe has the first name of who added it, set by the server on save (from the signed-in
  user's Google account; never a surname from the given name, never an email). Recipes already there, and those
  of the first load, have "Letizia".
- **Ideatore**: today's "Fonte" (`source`) is shown and asked as "Ideatore": a person, a book or a site,
  optional free text. Existing values are kept as they are.
- **Link**: a new optional link to the recipe on another site (`http` or `https` only), asked by the wizard,
  accepted by the first load and shown on the recipe page.

Out of scope: editing recipes (author, inventor and link included); author, inventor or link on the index card,
the tabs or the ingredient pages; searching or filtering by them; the export (`yaml-backup`); changing the
inventor values of existing recipes or filling their links; renaming the `source` key and column.

Depends on: `cloud-add` (merged and archived).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `recipe-schema`: the recipe table gains `author` and `link`.
- `content-files`: a recipe file may have `link`.
- `content-add-core`: the questions for inventor and link, and the check of a link.
- `content-add-save`: a saved recipe records its author.
- `site-add-wizard`: the recipe flow has the new `link` screen.
- `recipe-page`: "Ideatore", "Link" and "Autore" replace "Fonte".
- `site-access`: sign-in also stores the given name.

## Impact

- Database: one migration adding two columns to `recipe` and `given_name` to `user`; no data is rewritten.
- Code: schema, field catalogue and checks, import validation, draft/serialize/save path, Google sign-in and
  session user (`App.Locals`), recipe page.
- Docs and templates: `README.md`, `docs/content.md`, `content/templates/recipe.yaml`.
- No new dependency.
