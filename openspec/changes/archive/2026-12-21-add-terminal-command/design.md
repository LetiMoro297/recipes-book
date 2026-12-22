## Context

The core and `save` exist (`src/lib/add-content/`, `src/lib/server/add-content/`). This change is only a front end: it must call the core and `save`, never write a file itself, so that the write seam stays one.

## Decisions

**Organisation.** `scripts/add-content.ts` is a thin entry, like `scripts/import-content.ts`: it opens the database (`createDb(defaultDatabasePath())`), applies the migrations, then calls `runAddContent(io, { db, paths })` with the default paths (`defaultContentPath()`, `defaultPhotosPath()`, `defaultPhotosInboxPath()`, so `CONTENT_PATH` etc. apply) and sets `process.exitCode`. The first step of `runAddContent` is `importContent`, so the database matches the files; if it fails it prints `formatErrors` and returns 1 before asking anything (the existing content must be valid for an addition to be checked). Thus the broken-content case is unit-tested. The logic is `src/lib/server/add-content/terminal.ts`; the readline adapter is `terminal-io.ts`. Reason: the logic is testable without a terminal and the entry has nothing to test.

**Input/output seam.** `Io = { ask(prompt): Promise<string | null>; write(text): void }`; `null` is the end of input (Ctrl+D, closed pipe). `terminal-io.ts` builds the real `Io` over `node:readline/promises` (stdin/stdout) and resolves `null` on `close`. The flow turns `null` into an abort: it prints "Interrotto: nessun file è stato scritto." and returns exit code 1. Ctrl+C closes readline the same way.

**Flow.** `runAddContent(io, deps)` returns the exit code (0 saved or declined, 1 error or abort). Steps: choose (recipe/ingredient, asked again until valid); questions; fix loop; summary; confirmation; `save`. State is only the core's drafts; the choices come from `readChoices(db)` once, the existing content from `readExisting(paths.contentPath)` once (nothing is written before the end, so neither goes stale).

**Asking a field.** One function asks a field with the core's question and hint (`(Invio per saltare)` for an optional one), turns the text into a value with `parseAnswer`, then runs `checkAnswer(field, value, options)` with the options from `choicesOf`; an error is printed and the question asked again. For `choice`/`choices` the typed text is first resolved to option values: a number of the printed list, or the exact value or label (case-insensitive), or a part of a label matching one option; several for `choices`, separated by commas. The list is printed in full up to 20 options; above that (ingredients, countries) the person types part of the name and the matches are listed. No rule of the file contents is written here: the check stays the authority.

**Recipe.** Before the first question: "gruppi per gli ingredienti?" and "gruppi per i passaggi?" (s/n), stored in `lines_grouped` and `steps_grouped`. Lines and steps are loops ("un altro?"), at least one each. The `group` question is asked only when the list is grouped, and then it is required (all or none). The `unit` question is skipped when `quantity` was skipped (the import refuses a unit alone). An ingredient line is chosen among the existing ones; text matching none offers "crearlo come nuovo ingrediente?", which calls `addNewIngredient` and uses the returned id.

**New ingredients.** When the recipe is complete and fixed, `pendingIngredients(recipe, ids, drafts)` gives the ones to create, in order. For each, the ingredient questions are asked (its name is already known and not asked again), the draft is added to the addition and checked again.

**Fix loop.** After the recipe, and after each new ingredient, `checkAddition` runs. Its `errors` are printed (`file: message`, import messages stay English); for each distinct `(target, field)` with a field in the catalogue the question is asked again (a list field asks the whole list again) and the check repeats until `ok`. An error with no field in the catalogue, or any `contentErrors`, ends the command with nothing written. Reason: the core's `field` is made for this, and it spares the person starting again.

**Summary and save.** The summary lists each file (`ingredients/` first, `recipes/` last) with its path and YAML text, as `files` of the final `ok` check. Then "Salvo? (s/n)". Only `s` calls `save(check, db, paths)`. On `ok: false` it prints the message, the import errors with `formatErrors` and returns 1. On success it prints what was saved, for each file the `photoFolder` where to drop `<id>.<ext>`, and that the files are not committed: the person commits.

**Write seam.** `terminal.ts` and `terminal-io.ts` import no file-writing function (`node:fs` is not imported by `terminal.ts`); a unit test checks that and that the content folder is unchanged until the confirmation.

**Tests.** Unit tests (Vitest) with a scripted `Io` (a list of answers; the output is collected), on `project()` and `migratedDb()` of `src/lib/server/content/test-support.ts`, after an `importContent` of the temporary folder: never the real `content/` or `data/`. `terminal-io.ts` is tested with `PassThrough` streams. No end-to-end test: no scenario needs the server, and the entry only wires the pieces; a manual run is added to `docs/manual-steps.md`.

**Runtime dependencies.** None. `node:readline` is in Node.

## Risks / Trade-offs

- The fix loop re-asks a whole list for a list error: simple, at the cost of retyping lines. Editing a single line is left to a later change if needed.
- Importing first replaces the database like `npm run content:import`; acceptable, it is the same operation the app does at start.
