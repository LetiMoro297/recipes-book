## Context

The site writes content only with `saveAddition` and `saveRecipeEdit` (`src/lib/server/add-content/save.ts`). `recipe_tool`, `recipe_ingredient`, `recipe_step` and `recipe_photo` cascade on the deletion of their recipe. `activity.detail` has no foreign key, and `activity.action` is a TypeScript enum without a database check. Pages get `isOwner` from the root layout.

`ingredient-edit` and `list-add` are built in parallel; `ingredient-delete` comes after.

## Goals / Non-Goals

**Goals:** a deletion that writes everything or nothing, confirmed, for the owner only.

**Non-Goals:** see "Out of scope" in `proposal.md`. No generic deletion for other content.

## Decisions

### A form action of the recipe page

`delete` in `src/routes/ricette/[id]/+page.server.ts`: `requireOwner()`, delete, 303 to `cardIndexPath`, 404 when there is no such recipe. The page is open to everybody, so the action guards itself. Alternative: a route under `/modifica`, whose guard is for the level `edit`, not the owner.

### Confirmation in a popover

The same `popover` mechanism as the side menu and the shopping list: it opens, closes and submits without JavaScript, and Esc and an outside click come free. It holds a plain `POST` form (no `use:enhance`: the answer is another page) and an "Annulla" button with `autofocus`, so that Enter does not delete. The button is at the end of the article, away from "Modifica". Alternatives: `window.confirm` (needs JavaScript, buttons not ours); a confirmation page (one more route).

### One batch, locked like the edit

A function in `src/lib/server/`, beside the other writes, runs one batch: first the log entry (`delete_recipe`), whose required `user_id` is a subquery that gives the user only if the recipe exists; then `DELETE FROM recipe`, and the cascades remove the rest. A missing recipe, also one deleted by a simultaneous request, fails the batch, so there is never an entry without a deletion. After a failure the recipe is read again: absent is 404, else the error is thrown (HTTP 500, the site's error page). Session, batch and second read: 3 calls.

### A save that meets a deletion

`saveRecipeEdit` already answers `undefined` (404) for a missing recipe. When its batch fails because the recipe was deleted after the check, it now does the same instead of reporting a version conflict.

### A recipe added again is told apart by its version

A new recipe with a deleted one's title takes its id, so id and version 1 would match an old edit. The version therefore carries a series: `series × 1,000,000 + edit number`. `saveAddition` picks the series at random for a new recipe (as it sets the author, after the check); edits keep it, since they add one. Stored and imported recipes are series 0, which no new one gets. One pure function in `src/lib/`, used by server and browser, tells whether two versions are of the same series.

`saveRecipeEdit` compares the sent version with the stored one, both before the check and after a failed batch: another series is `undefined` (404), the same series with another number is the conflict (409). The batch's lock on the exact version already stops the write.

`EditState.restore` drops and removes a slot of another series, so an old draft is not shown on the new recipe.

No migration: the column is an integer without a check, and the largest value, about 10^15, is a safe integer. Two equal random series have a chance of 1 in 10^9. Alternatives: an incarnation or creation column (a migration and a second value in the form and the slot); the id of the last `delete_recipe` log entry (log data in page data, which `activity-log` forbids); refusing the old address to a new recipe (changes what adding does).

### The owner's unsaved changes

The deletion form's submit handler removes the recipe's slot (`draft-store.ts`, key `editKey`), so it does not stay in the owner's browser for nothing. A deletion that then fails loses those unsaved changes: acceptable after confirming a deletion.

## Risks / Trade-offs

- [An edit of a deleted recipe left open in a tab, then saved after the title is reused] → 404; the answers stay in that tab, and opening the edit again shows the new recipe.
- [Going back to the old version of the site] → It keeps working with large versions; recipes it adds are series 0, so this protection does not cover them.
- [Deleted by mistake] → Confirmation; database recovery and backup (ADR 0011).
- [Parallel changes also touch `activity.action` and `labels.ts`] → Additions only; merge keeps both.

## Migration Plan

No migration (`npm run db:generate` produces none). Going back to the old version needs nothing: it never reads the log.
