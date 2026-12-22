## Why

Recipe titles should have only the first letter upper case ("Torta al cioccolato"), but nothing helps to write them so: "Torta al Cioccolato" is in the book.

## What Changes

- On add (site wizard and `npm run content:add`), the first letter of a recipe title is capitalised.
- When the title has other upper case letters (words with a capital, or all caps), the lower case title is suggested. The person chooses it or keeps their own, so proper names stay ("Torta Sacher").
- The title of `content/recipes/torta-al-cioccolato.yaml` becomes "Torta al cioccolato" and its `index_title` "cioccolato", as it must be a part of the title with the same case.

Out of scope:
- Ingredient names, and every other text (casing or suggesting `index_title` on add included).
- A check in the import: hand-written files are not verified, as proper names cannot be told apart.
- Editing the titles of saved recipes.
- Process documents (`docs/agents/`, e.g. the Chef's).

Dependencies: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-add-core`: the title casing rule shared by the front ends.
- `content-add-terminal`: confirmation of the suggested title.
- `site-add-wizard`: suggestion on the title screen.

## Impact

`src/lib/add-content/` (rule, title screen, labels), `src/lib/server/add-content/terminal.ts`, one content file, `docs/content.md`, `docs/manual-steps.md`. No new dependencies; ids, database and import unchanged.
