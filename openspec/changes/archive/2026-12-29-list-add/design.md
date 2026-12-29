## Context

The four lists are tables (`ingredient_category` and `course` have `position`; names unique on `lower(name)`). The wizard gets them as `Choices`; all choice questions are rendered by `FieldScreen.svelte`. A recipe already keeps its new ingredients in the draft (`new_ingredients`) and writes them in the save batch.

## Goals / Non-Goals

**Goals:** one place that knows the rules of new entries; core functions keep taking `(draft, choices)`.

**Non-Goals:** managing entries (`list-manage`); schema changes.

## Decisions

### Kept in the draft, written at the save
`draft.new_entries`: per source (`courses`, `categories`, `units`, `tools`), id → `{ name, plural? }`. Same pattern as new ingredients: no new endpoint, no orphan entries from abandoned drafts, atomic with the content. Alternative: insert when typed — rejected for those reasons.

### One pure module, `src/lib/add-content/new-entries.ts`
Shared by client and server:
- cleaning (per source) and the match key: cleaned name, accents folded, lower case, all whitespace removed;
- resolving a typed name against `Choices`: the id of an entry with an equal name, else (units) with an equal plural, else `idFromName` with `-2`, `-3`… when taken; no id → error;
- `withNewEntries(choices, draft)`: `Choices` plus the draft's entries (courses and categories at the end, units and tools in the name order of `readChoices`);
- reading an untrusted `new_entries`, and pruning the entries no answer uses (`course`, `category`, `tools`, line `unit`, `ingredient_drafts[*].category`).

### `withNewEntries` applied by the hosts
The pages that hand `choices` to the screens and to `redirectTarget` derive it from the draft, so flow, list and summary functions do not change. The server does the same before parsing.

### Text screens inside the field screen
"Altro…" swaps the question for the name (and plural) screen as local state of `FieldScreen`, like the title case choice: no new routes in the four route families. Its value in the `<select>` cannot be an id (e.g. `+`). The entry stays local until the screen is left; then it enters the draft with the answer, and unused ones are pruned. Pruning also runs where list entries are removed. A reload loses an unkept entry, like typed text.

### Server: resolve first, then parse as today
Both parsers of `submit.ts` first re-clean and resolve the sent entries against the database's `Choices`, rewriting the draft's references to the final ids; then they parse with the extended `Choices`. They return the used entries (`newEntries`) with the draft; `Addition` and `Rows` carry them through `checkAddition`.

### Writing
`write.ts` gets the statements of new entries; `contentStatements` puts them before ingredients and recipes (foreign keys), so `saveAddition` and both edit saves write them. `position` is a `max(position) + 1` subquery in the insert: no extra read, right with several entries in one batch.

### Ingredient edit and recipe deletion
`saveIngredientEdit` takes `newEntries` from `parseIngredientDraft` and writes them after the version lock, like `saveRecipeEdit`, so a refused edit adds none. Deleting a recipe leaves the entries it used.

## Risks / Trade-offs

- [Two saves add the same entry at once] → the second batch fails on a key and answers the generic save error; the draft is kept and a retry reuses the entry.
- [A typo creates a wrong entry] → fixed by `list-manage`; it is only created if the content is saved.
- [An existing entry is itself named "Altro"] → the choice reads "Altro…" and stays distinct.
