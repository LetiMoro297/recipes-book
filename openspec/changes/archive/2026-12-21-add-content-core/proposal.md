## Why

The human wants to add recipes and ingredients without writing YAML by hand: from the site (a guided wizard, one question per screen) and from a terminal command. Both front ends must ask the same questions in the same order and apply the same rules. This change builds the **core** they share, so neither front end has to duplicate it and the import's rules stay the only authority.

## What Changes

- **Draft model**: the in-progress recipe or ingredient (every field of `docs/content.md`, optional ones skippable, groups all-or-none per list), plain JSON data. A recipe draft refers to ingredient ids; the ones that do not exist yet are its **new ingredients**, listed by a function (the front end creates them after the whole recipe is written).
- **Field catalogue**: one declarative entry per field (question and hint in Italian, kind, required or optional, choices source, light check), in the order of the templates. It also turns an answer typed as text into a value.
- **Id from the name**: from the title or name (lowercase, accents folded, hyphens). Never asked.
- **Choices from the database**: courses, units, tools, categories and existing ingredients.
- **YAML serialization** of a recipe and of an ingredient, matching `content/templates/` and `docs/content.md`.
- **Check with the import's own rules**: the YAML text of the draft and its new ingredients is validated, together with the existing content, by the existing `validate`. An existing id is an error. The result carries the checked files, for the next change to write.
- `docs/content.md` points to the core and states the "add only" rule.

Out of scope:

- Writing any file, the `save` function, the import run and any undo (change `add-content-save`).
- The terminal command and every page of the site (changes `add-terminal-command`, `add-site-wizard-*`).
- Editing an existing recipe or ingredient: the flow only adds; fixes are by hand.
- Photos: the draft has no photo; the front ends only tell where to drop it (`data/photos/<kind>/<id>.<ext>`).
- Extending courses, units, tools or categories: the flow chooses among the existing ones.
- Translating the import's error messages (they stay English, as the import prints them).
- Any change to `validate.ts`, the import, the database schema or ADR 0002.

## Dependencies

None. Depended on by `add-content-save`, then `add-terminal-command` and `add-site-wizard-shell` → `add-site-wizard-lists` → `add-site-wizard-finish` (not planned here).

## Capabilities

### New Capabilities

- `content-add-core`: the draft model, the field catalogue, the id from the name, the choices, the YAML serialization and the check of a recipe or an ingredient to add.

### Modified Capabilities

None.

## Impact

New modules `src/lib/add-content/` (shared by browser and terminal) and `src/lib/server/add-content/` (server and terminal only), with their unit tests; `docs/content.md`. No new dependency (`yaml` is already a runtime dependency), no migration, no change to existing modules, no route, no script.
