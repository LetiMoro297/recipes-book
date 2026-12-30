# Content

The database (Cloudflare D1) is the only source of truth for recipes and ingredients
([ADR 0008](adr/0008-no-real-content-in-the-repository.md)). Texts are Italian, keys are English.

**Content is added from the site**, on the page "Aggiungi" (`/aggiungi`), by who can add, and recipes and ingredients are
edited from their page by who can edit: it goes straight to the database and no file is written.

The YAML files of a content folder are loaded once, into an empty database. **Editing them has no effect once they
are loaded.** They only give local runs and tests some data: the repository's, in `tests/fixtures/content/`, is
invented and holds no real content. The production database
gets no first load: the deploy only applies migrations. The [staging site](publishing.md#staging-site) loads the
repository's data into its own database while that has no content.

| Path in a content folder                                                 | Content                           |
| ------------------------------------------------------------------------ | --------------------------------- |
| `recipes/<id>.yaml`, `ingredients/<id>.yaml`                             | one recipe or ingredient per file |
| `ingredient-categories.yaml`, `courses.yaml`, `tools.yaml`, `units.yaml` | the lists                         |
| `photos/recipes/<id>.webp`, `photos/ingredients/<id>.webp`               | the photos (optional)             |

The commented templates `content/templates/recipe.yaml` and `content/templates/ingredient.yaml` describe the
format; they are never imported. The rest of this page describes that format.

- **Ids**: the file name without `.yaml` (`spaghetti-aglio-olio-peperoncino.yaml`) is the id; the `id` of
  a list entry is its `id` field. Only lowercase letters `a`-`z`, digits and hyphens.
- **Fields**: the comments of the templates explain every field. A unit may have a `plural`
  (`spicchio` → `spicchi`), shown for quantities above 1; without it the `name` is always used.
- **Site wizard** (`/aggiungi`): one question per screen, the catalogue's questions and checks
  (`src/lib/add-content/flow.ts`, `wizard.ts`). The draft lives in the browser's `localStorage`, one slot per
  kind (`ricettario:aggiungi:ricetta`, `…:ingrediente`), written at every move and trusted only after a new
  check. A recipe asks, right before each list, whether it has groups (`lines_grouped`, `steps_grouped`; all
  or none per list), then shows a list screen; each entry is a run of one-field screens (`unit` only after a
  quantity, `group` only in a grouped list). The rules of entries are in `src/lib/add-content/lists.ts`. A
  line's ingredient is typed by name: a name that is not an ingredient yet is registered in the browser draft's
  `new_ingredients` and marked "Nuovo". After the steps, the recipe asks the new ingredients one field at a time
  (a hub, then one screen per field; the answers are kept in the draft's `ingredient_drafts`, by id). The
  summary's "Foto" section takes one optional photo for each new item (`src/lib/add-content/photos.ts`), kept in
  the page's memory: a reload loses them.
  - **New list entries** (`src/lib/add-content/new-entries.ts`): the questions on course, category, unit and tools
    offer "Altro…" (a unit also asks its plural, optional). The entry is cleaned (spaces; first letter upper case,
    units all lower case) and kept in the draft's `new_entries`; one no answer uses is dropped. A name equal to an
    entry apart from case, spaces and accents reuses it; for a unit, its plural counts too.
- **Save** (`src/lib/server/add-content/`): the action `?/save` parses the untrusted draft (texts trimmed, at most
  100 entries and 5000 characters), checks it with the rules of the first load, on the names in the database, and
  writes content, photos and the log entry of a recipe (`activity`) in one batch: all or nothing. An id comes from
  the title or name (accents folded, `Pasta all'uovo` → `pasta-all-uovo`); an id already used is an error, also
  when someone else takes it during the save: nothing is overwritten. An ingredient's name must not be confused
  with another's: neither equal to it, ignoring case, nor with the same id, so that a typed name means one
  ingredient. The draft leaves the browser only after a
  successful save. A test keeps the rules equal to the import's, through the YAML of `serialize.ts`. A recipe is
  for 1 to 30 people, with 0 to 2880 minutes of preparation and 0 to 2880 of cooking (`src/lib/recipe-limits.ts`).
  New list entries are cleaned and matched again, then written in the same batch, before the content that uses
  them (also by the edit of a recipe or ingredient): courses and categories go last.
- **Editing a recipe** (`/modifica/ricetta/<id>`, [ADR 0009](adr/0009-editing-recipes.md)): the same screens, parser
  and checks as adding, starting from the summary filled with the recipe; every screen is open at any time. The
  address and the author never change.
  - **Unsaved changes**: one slot per recipe (`ricettario:modifica:ricetta:<id>`), with the version they started
    from; none while the answers equal the stored ones. A save or "Annulla" removes it.
  - **Save** (`saveRecipeEdit` in `save.ts`): replaces answers and lists and logs it (`edit_recipe`) in one batch.
    `recipe.version` grows by one at every edit: a save that started from another version is refused (409). It is
    `series × 1,000,000 + edit number`, with a random series for a recipe added from the site (0 for the first load):
    another series is a new recipe at a deleted one's address, so the old edit answers 404 and its unsaved changes
    are dropped. The
    log entry is the first statement and fails on another version, which undoes the whole batch.
  - **Photo**: kept as it is, replaced by a chosen one or removed ("Togli"), only at the save.
- **Editing an ingredient** (`/modifica/ingrediente/<id>`, [ADR 0010](adr/0010-editing-ingredients.md)): as for a
  recipe (slot `ricettario:modifica:ingrediente:<id>`, months and allergens compared as sets; `saveIngredientEdit`,
  log `edit_ingredient`, `ingredient.version`, same photo choices). The address never changes, even with another
  name, and the recipes using the ingredient show the new data at once.
- **Deleting a recipe** ("Elimina" at the end of its page, after a confirmation; owner only,
  [ADR 0011](adr/0011-deleting-recipes.md)): `deleteRecipe` in `save.ts` removes the recipe with its tools,
  ingredient lines, steps and photo and logs it (`delete_recipe`) in one batch. Ingredients and tools stay. Saving an
  edit of a deleted recipe answers 404.
- **Deleting an ingredient** ("Elimina" at the end of its page, after a confirmation that warns when recipes use it;
  owner only, [ADR 0012](adr/0012-deleting-ingredients.md)): `deleteIngredient` in `save.ts`, logged
  `delete_ingredient`, in one batch. An unused ingredient is removed. A used one stays as `ingredient.deleted`,
  without its photo, its id and name still taken: it is not listed, offered or editable, and its page is the red
  "Ingrediente mancante!". The recipes keep their lines, say what is missing, count diet and allergens without it
  (with a warning triangle) and are light red in the schedario; their edit may keep the line (`Choices.kept`).
  - **Restoring**: creating an ingredient with the same name (ignoring case, accents and punctuation), alone or in
    a recipe, writes over the deleted row and keeps its id (the last name, after a rename).
  - **Versions**: as for a recipe, an ingredient added or restored from the site starts a random series, so an old
    edit of a deleted ingredient answers 404.
- **Ingredient files** accept `deleted: true`, which loads a deleted ingredient; the backup writes it.
- **Managing the lists** ("Gestione elenchi", `/gestione`; owner only, [ADR 0013](adr/0013-managing-the-lists.md)):
  `src/lib/server/lists.ts` renames, deletes and reorders courses, categories, units and tools.
  - **Rename**: cleaned as a new entry; a name or plural equal to another entry's of the list is refused. The id never
    changes.
  - **Delete**: a used entry needs another one of its list to take its place in every recipe or ingredient, which is
    also how two entries are merged. Deleted ingredients count as uses of their category. Quantities are not converted. An open draft that names the deleted entry is
    refused at the save, on its question; `version` does not grow, so other open edits are saved.
  - **Order**: courses and categories move by one place, and the wizard follows; units and tools are alphabetical.
  - **Log**: `rename_entry` and `delete_entry`, with `<list>/<id>`, plus `><id>` for a replacement (lists: `courses`,
    `categories`, `units`, `tools`). Moves are not logged.
- **Author and link**: every recipe has an `author`, the first name of who added it: the save sets it from the
  signed-in user (`src/lib/server/access/author.ts`), never from the draft or a file; recipes of the first load
  have `Letizia`. `source` ("Ideatore") is who invented the recipe; the optional `link` is its page on another
  site, `http` or `https` only (`src/lib/web-address.ts`).
- **Photos of the site**: the browser turns each chosen photo into an upright JPEG with no metadata, at most
  1200 px on the longest side and 400 000 bytes (`src/lib/add-content/shrink.ts`). At most 20 photos and
  10 000 000 bytes per save, counted as they arrive; the server refuses a photo that is not a JPEG or is too
  heavy.
- **Title casing**: a recipe title has only its first letter upper case, except proper names (`Torta Sacher`).
  The wizard capitalises the first letter and, when the title has other capitals, suggests the lower
  case title: the person takes it or keeps their own (`src/lib/add-content/title-case.ts`). The import does not
  check it.
- **Index title**: recipes are filed A–Z by their index key: the optional `index_title` (a part of the
  title, written exactly as in it) or else the title. The key must start with a letter (accents folded:
  `À` → `A`), numbers in words; otherwise the import reports an error.
- **Allergens** of an ingredient have three states: listed (`allergens: [milk]`), none (`allergens: [none]`,
  alone) and not stated (no field). The site requires an answer ("Nessuno" for none); files may leave the field
  out, and the backup keeps the difference. The database stores "none" as `ingredient.no_allergens`. The pages of an
  ingredient say "Nessuno" or "non indicato"; a recipe and its card warn when an ingredient's are not stated.
- **Groups**: an ingredient line may have an optional `group` (free text, e.g. `Impasto`), and a step may
  be written as `group` + `text` instead of a plain text. All or none per list: when one line (or step)
  has a group, every one needs it. Line and step groups are independent (a recipe may group only its
  steps, with names such as `Cottura`), and a group may come back after another. The recipe page shows
  the group name where it changes; the page lists the ingredient lines alphabetically, inside each group when there are groups
  (the file keeps the order written); step numbering continues across groups.
- **Photos of the first load**: already in their final form: WebP, at most 1200 px on the longest side and 400 000 bytes, named
  `<id>.webp`. The import checks only their names, places and size, and stores them in the database with the
  first load. There is no `photo` field. The app serves a photo at `/foto/ricette/<id>` or
  `/foto/ingredienti/<id>` from the database (404 when there is none), as JPEG or WebP by its first bytes; the build holds no photo.
- **First load**: `node scripts/import-content.ts` applies the pending migrations and, only if the database has no
  content, checks every file and writes everything, or nothing if there is an error. It prints
  `Content imported: N recipes and M ingredients.`, that the content is already loaded, or every error as
  `<file>:<line>: <message>` on the standard error (exit code 1). `npm run data:update` (migrations, then
  import; an import error is printed and it still exits 0) runs before `npm run dev`. To load again: [starting again from the files](../README.md#setup-and-run).

## Backup

The database recovers by itself only the last 7 days, so the content is also copied to the branch `backup` of
this repository ([ADR 0007](adr/0007-weekly-backup-in-the-repository.md)).

- **Holds**: every recipe (with its `author`, the first name) and ingredient, the four lists and the photos, each
  as `.webp` and `.jpg`, laid out as a content folder. Each commit mirrors the database.
- **Leaves out**: everything about accounts (users, emails, invites, sessions, the activity log).
- **When**: every Monday, early morning UTC (`.github/workflows/backup.yml`). No commit when nothing changed. An
  empty database, an unreadable photo or any other error fails the run and leaves the branch as it was.
- **By hand**: on GitHub, "Actions" > "Backup" > "Run workflow". **Check**: the run is green and the branch
  `backup` holds the files.
- GitHub switches off the scheduled workflows of a public repository after 60 days without activity: turn
  "Backup" on again in "Actions".
- **Nothing imports it**: it is a copy to read. The import refuses its `author` field and `.jpg` photos.
