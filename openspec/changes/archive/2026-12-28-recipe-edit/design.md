## Context

Adding is a wizard whose state (`WizardState`) lives in the layout of `/aggiungi/[kind]`; its screens are components of `src/lib/add-content/` that build their links from the flow's kind. The server parses the draft (`submit.ts`), checks it (`check.ts`) and writes it in one D1 batch (`save.ts`). The write counts on primary keys to fail on a conflict. Nothing updates or deletes content today.

Limits: D1 has no interactive transaction (a `batch()` is all or nothing), at most 5 calls per request, 100 parameters per statement, and no table rebuild in a migration.

`ingredient-edit` follows with the same mechanism, and `recipe-delete` and `list-add` build on this change.

## Goals / Non-Goals

**Goals:** one set of screens, one parser and one check for adding and editing; no lost update; an edit that writes everything or nothing.

**Non-Goals:** see "Out of scope" in `proposal.md`. No generic code for ingredients beyond what the shared parts give for free.

## Decisions

### Routes under `/modifica/[kind]/[id]`

They mirror `/aggiungi/[kind]`: a layout that loads the data, `[step]`, and `[step]/[entry]/[field]`. Only the kind `ricetta` answers now; `ingredient-edit` opens the other one without new route files. Every load and action calls a new `requireCanEdit()`, and a test like `src/routes/aggiungi/guard.test.ts` covers them all. Alternative: `/ricette/<id>/modifica`, which would need a second copy of the routes for ingredients.

`canEdit` sits beside `canAdd` in `locals.user` and in the layout data; it is true for the owner and the level `edit`.

### The flow knows whether it edits

`Flow` gets an optional `editing: { id }`. Two functions of the flow give the address of a screen and of an entry, choosing the add or edit builder of `urls.ts`; the components use only those. The logic of the two `[step]` pages moves to shared components in `src/lib/add-content/`, so each route file only gives the wizard and the data.

Movement in an edit is a pure function of the flow module: "Avanti" goes to the first screen not done, else the summary; "Precedente" to the summary. Walking through 16 questions to fix one would be unusable. The guard lets every screen of the flow open: if the summary waited for complete answers, turning groups on by mistake would trap the person on the list. The server's check, with its "Correggi" links, covers incomplete drafts.

### The stored recipe becomes a draft

One server function turns the rows of a recipe into a `RecipeDraft`: nulls become absent keys, and a groups answer is true when an entry has a group. The backup export builds the same object today: it uses the new function too. The edit layout reads in one batch the recipe's row, tools, lines and steps, beside `readChoices`: 3 calls with the session.

The draft is not sanitized when it comes from the database: a value outside today's limits is shown and then refused with its error, not silently dropped.

### Unsaved changes

`WizardState` takes its storage slot as a parameter instead of deriving it from the kind. The edit's slot is per recipe and holds `{ v, version, draft }`, `version` being the recipe version the edit started from. The state keeps the starting draft to know if something changed (comparison independent of key order) and removes the slot when nothing did. A restored slot keeps its own version, even when older than the database's: the save then reports the conflict, instead of dropping the changes silently or overwriting the other person's. Slots go through `sanitizeDraft`, as in adding.

The state is created again when the recipe id changes. The photo choices (new file, removal) stay in memory only.

### Optimistic lock inside the batch

`recipe.version` (integer, not null, default 1) is added with one `ALTER TABLE ... ADD`, without a `check`, which would rebuild the table. The form sends the version the edit started from.

- The check compares it with the stored one, read in the same call as the existing ingredients. If it differs, the answer is the conflict alone.
- The batch must also fail when the version changes between check and write. An `UPDATE ... WHERE version = ?` that matches no row does not fail a batch, and the deletes and inserts after it would still run. So the **first statement is the log entry, whose required `user_id` is a subquery that gives the user only if the recipe has the expected version**: otherwise it is null, the `NOT NULL` constraint fails and D1 rolls everything back.
- After a failure the rows are read again, as in adding: another version is the conflict (409), an ingredient just added is its error (400), anything else is 500.

Alternatives: conditions on every statement (each new one could forget it); a hash of the content (more to read, and nothing to test in SQL); a timestamp (two saves in the same instant).

That is at most 5 calls: session, choices, existing, batch, second read.

### The write

In order: log entry; new ingredients; `UPDATE recipe` with `version + 1`; delete and insert again tools, lines and steps; photo. The inserts of a recipe's children are the ones of `contentStatements`, taken out into a shared function.

- Drizzle leaves out of `set()` the keys that are `undefined`: every optional column must be passed as null when blank, or the old value would stay.
- `id` and `author` are never in the `set()`. The id comes from the address.
- Photo, three cases: nothing sent, neither the column nor `recipe_photo` is touched; a file, the row is replaced and the column set; the form entry `photo_removed`, the row is deleted and the column set to null. A file wins over a removal.

`checkAddition` gets the id being edited: the recipe's own id is then not "already used", and the rows use it instead of `draftId`. All other rules are the same. The save action's reading of the form (size limit, errors) moves to a shared server function.

### Summary and photo section

`SummaryScreen` and `PhotosSection` get the edit's differences as props: the current photo (its address), whether it is to be removed, the button texts and "Annulla". The Italian texts go in `labels.ts`.

### Backup

It lists the photos and reads them one by one later: with removals from the site, a row can be gone by then. The export skips it.

## Risks / Trade-offs

- [Two recipes can have the same title, by editing one] → Accepted: the address tells them apart, and refusing it needs a rule on titles that adding and the import do not have.
- [A title can be refused when adding because its id belongs to a recipe since renamed] → Accepted: it follows from the address that does not change; the existing message asks for another name.
- [The person whose save is refused types the changes again] → Accepted with the human: a warning, not a merge. Their answers stay readable on the summary until they press "Annulla".
- [An edit writes many statements for a long recipe] → Same count as adding it, within one batch.
- [Moving the page logic to shared components can break adding] → The existing unit, e2e and browser tests of adding must pass with no change to what they expect.

## Migration Plan

The deploy applies the migration before the new version of the site. The old version ignores the new column, so going back to it needs nothing.
