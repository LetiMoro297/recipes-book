# Content

Recipes and ingredients are written by hand as YAML files in `content/`, committed in git. The files
are the source of truth: the database is rebuilt from them by the import and is never edited by hand
(see [ADR 0002](adr/0002-content-as-yaml-files-in-git.md)). Texts are Italian, keys are English.

| Path                                                                                    | Content                               |
| --------------------------------------------------------------------------------------- | ------------------------------------- |
| `content/recipes/<id>.yaml`, `content/ingredients/<id>.yaml`                            | one recipe or ingredient per file     |
| `content/ingredient-categories.yaml`, `courses.yaml`, `tools.yaml`, `units.yaml`        | the lists; add entries to extend them |
| `content/templates/recipe.yaml`, `content/templates/ingredient.yaml`                    | commented templates, never imported   |
| `data/photos/recipes/<id>.<ext>`, `data/photos/ingredients/<id>.<ext>` (optional, git-ignored) | your photo, never changed by the import (see below) |
| `content/photos/recipes/<id>.webp`, `content/photos/ingredients/<id>.webp`                 | the shrunk photos, in git (see below)               |

- **Ids**: the file name without `.yaml` (`spaghetti-aglio-olio-peperoncino.yaml`) is the id; the `id` of
  a list entry is its `id` field. Only lowercase letters `a`-`z`, digits and hyphens.
- **Add an ingredient or a recipe**: copy the template to `content/ingredients/<id>.yaml` or
  `content/recipes/<id>.yaml` and fill it; its comments explain every field. Add the ingredients before
  the recipes that use them. To extend a list, add an entry to its file. A unit may have a `plural`
  (`spicchio` → `spicchi`), shown for quantities above 1; without it the `name` is always used.
- **Adding content**: a core shared by the guided front ends (`src/lib/add-content/` for the drafts, the
  questions and the id; `src/lib/server/add-content/` for the choices, the YAML and the check) only adds
  recipes and ingredients, never edits them. The id comes from the title or name (accents folded,
  `Pasta all'uovo` → `pasta-all-uovo`); an id already used is an error. The check runs the import's own
  rules on the new file texts. `save` (`src/lib/server/add-content/save.ts`) is the only code that writes content files: it writes a checked addition (new ingredients first, never overwriting), runs the import, and removes its own files if a step fails. It also writes the shrunk photos given with the addition to `content/photos/`, under the same rules; it never touches `data/photos/`. It makes no git commit. The terminal front end is `npm run content:add` (`scripts/add-content.ts`; the flow in `src/lib/server/add-content/terminal.ts`): it imports the content first, asks the core's questions one at a time, runs the check, shows the files and saves after a confirmation, through `save` only.
- **Site wizard** (`/aggiungi`): one question per screen, the catalogue's questions and checks
  (`src/lib/add-content/flow.ts`, `wizard.ts`). The draft lives in the browser's `localStorage`, one slot per
  kind (`ricettario:aggiungi:ricetta`, `…:ingrediente`), written at every move and trusted only after a new
  check; nothing reaches the server before the save. The ingredient summary posts the draft to the action
  `?/save`, which checks it again (`src/lib/server/add-content/submit.ts`, `checkAddition`), calls `save` and
  redirects to the new ingredient; errors link back to the screen that fixes them. A recipe asks, right
  before each list, whether it has groups (`lines_grouped`, `steps_grouped`; all or none per list), then
  shows a list screen; each entry is a run of one-field screens (`unit` only after a quantity, `group` only
  in a grouped list). The rules of entries are in `src/lib/add-content/lists.ts`. A line's ingredient is
  typed by name: a name that is not an ingredient yet is registered in the browser draft's
  `new_ingredients` (pending, created after the recipe) and marked "Nuovo". After the steps, the recipe asks the new ingredients one field at a time (a hub, then one screen
  per field; the answers are kept in the draft's `ingredient_drafts`, by id).
  The summary posts the draft to `?/save`, and the server parses it again (`parseRecipeDraft`: lists, groups,
  each new ingredient, limits of 100 entries and 5000 characters), then `checkAddition` and `save` (new
  ingredients first), and redirects to the recipe. The files stay uncommitted. The summary's
  "Foto" section takes one optional photo for the item and for each new ingredient (`src/lib/add-content/photos.ts`).
  The files stay in the page's memory, not in the draft: a reload loses them. They are posted with the draft
  (100 MB in total), shrunk by `src/lib/server/add-content/photos.ts` and written by `save`; the uploaded original
  is not kept. The write pages have **no guard** (no localhost check, no login): block them before the site is
  shared (roadmap idea "Share the app with friends through Tailscale").
- **Title casing**: a recipe title has only its first letter upper case, except proper names (`Torta Sacher`).
  On add, both front ends capitalise the first letter and, when the title has other capitals, suggest the lower
  case title: the person takes it or keeps their own (`src/lib/add-content/title-case.ts`). The import does not
  check it.
- **Index title**: recipes are filed A–Z by their index key: the optional `index_title` (a part of the
  title, written exactly as in it) or else the title. The key must start with a letter (accents folded:
  `À` → `A`), numbers in words; otherwise the import reports an error.
- **Groups**: an ingredient line may have an optional `group` (free text, e.g. `Impasto`), and a step may
  be written as `group` + `text` instead of a plain text. All or none per list: when one line (or step)
  has a group, every one needs it. Line and step groups are independent (a recipe may group only its
  steps, with names such as `Cottura`), and a group may come back after another. The recipe page shows
  the group name where it changes; the page lists the ingredient lines alphabetically, inside each group when there are groups
  (the file keeps the order written); step numbering continues across groups.
- **Photos**: a photo is chosen in the site wizard, or dropped by hand. By hand: drop the photo in `data/photos/recipes/` or `data/photos/ingredients/` as `<id>.<ext>`, with `<ext>`
  one of `jpg`, `jpeg`, `png`, `webp`. The import shrinks it into `content/photos/<kind>/<id>.webp`, in git: longest side at most 1200 px, WebP quality 80, all metadata (GPS
  included) removed; a photo still over 400 KB (400 000 bytes) after that is an error. The original is never
  changed or deleted; a photo already imported is skipped, and a newer original replaces its WebP. A photo already
  in `content/photos/` is shrunk in place, as before. There is no `photo` field. Name, extension or place wrong:
  the import reports it. The app serves a photo at `/foto/ricette/<id>` or `/foto/ingredienti/<id>` (404 when
  there is none). A photo uploaded in the wizard is shrunk by the same rules, but one still over 400 KB is
  shrunk further (lower quality, then smaller sides) instead of refused; only JPEG, PNG and WebP are accepted.
- **Import**: `npm run content:import` applies the pending migrations, checks every file and photo, shrinks the
  photos into `content/photos/` and replaces the content of the database. It prints `Content imported: N recipes and M ingredients.`, or
  every error as `<file>:<line>: <message>` on the standard error (exit code 1) and changes no file or database.
  `npm run data:update` (migrations, then import; import errors are printed and it still exits 0) runs
  before `npm start`, `npm run dev` and `npm run site`: if the import fails, the app starts anyway with
  the previous data. After editing files while the server runs, run `npm run content:import`.
  The site shows what the last import wrote, with no restart needed.
