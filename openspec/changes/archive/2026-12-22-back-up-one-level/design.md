## Context

`BackButton.svelte` is a link to `/` whose click is taken over to call `history.back()` (`back.ts`). It is rendered by the layout on every page but the home, and again inside the card dialog of `/schedario`. The recipe and ingredient pages also have a `BackLink.svelte`.

## Decisions

- **A plain link, no click handling.** `BackButton` takes the target as `href`. Going up needs no JavaScript, so it behaves the same without it, and modified clicks need no special case. `back.ts` (`goBack`, `plainClick`) is deleted.
- **The parent is a pure function of the pathname**, `parentPath(pathname)` in `src/lib/urls.ts`, next to the paths it returns. Prefix rules: `/ricette/…` → `cardIndexPath`, `/ingredienti/…` → `ingredientsPath`, `/aggiungi/…` → `addPath`, anything else → `/`. One function in one place is simpler than a parent declared by each page.
- **Errors go home.** The layout passes `/` when `page.error` is set, whatever the address (`/ricette/nope` is not under a real recipe).
- **A normal navigation**: following the arrow adds a history entry, like any link, so the browser's Back returns to the page left. "Never through history" is about the destination.
- **Faded = the same component without a target.** With no `href`, `BackButton` renders the arrow faded and inert (`aria-disabled`). The card dialog renders that form: the layout's button is behind a modal dialog, so it cannot be restyled into reach, and the dialog's copy shows the faded look above the dimming. A click on it is not a click on the dialog itself, so the card stays open. `ingredient-side-card` can reuse the form.
- **Draft kept** needs no work: the draft is stored as answers are confirmed, and the arrow leaves the wizard like the header or menu links do.

## Risks / Trade-offs

- On a wizard step, text typed and not confirmed with "Avanti"/"Precedente" is lost, as when leaving by any other link. Accepted.
- From a recipe reached through an ingredient page, the arrow goes to `/schedario`, not back to the ingredient: the browser's Back does that (accepted by the human).
