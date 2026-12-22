## Context

The menu entries are one list, `menuEntries` (`src/lib/site-menu.ts`), which also drives the current-page mark. The back button is fixed at the bottom right of every page but the home, so the bottom left of the home is free. The box zoom makes the box (`z-index: 1`) and the top view (`z-index: 2`) fixed layers.

## Goals / Non-Goals

**Goals:** the button on the home, two menu entries, no navigation to the card index after the person has left.

**Non-Goals:** a shared button component, or any change to `BackButton.svelte`.

## Decisions

- **The button is markup and style in `src/routes/+page.svelte`**, not in the layout nor a new component: only the home uses it, and the page already excludes the error page at `/`.
- **A plain `<a href={addPath}>`** with `addLabel` and a `+` span with `aria-hidden="true"`, like the ☰ of the menu: it works without JavaScript and is named "Aggiungi".
- **Same look as the back button** (paper, ink, border, radius, shadow, accent focus), mirrored to the left. The few CSS rules are repeated rather than extracted: one has an icon and a fixed size, the other has text.
- **No positive `z-index` on the button**: the zoom layers then paint over it, with no script.
- **The menu entry is removed from `menuEntries`**; `addLabel` and `addPath` stay, used by the button and the choice page.
- **Leaving resets the box**: the home listens to SvelteKit's `beforeNavigate` and runs its existing `reset()`. Cancelling the animations rejects their `finished`, so the opening stops before its `goto`, with no new state. It must act when the navigation starts: on unmount would be too late for a slow page, and the animations of removed elements still finish.
- **The opening's own `goto` is ignored** (navigation type `goto`): resetting then would flash the closed box before the card index.

## Risks / Trade-offs

- [On a very short viewport the fixed button can overlap the box] → checked by hand at 360 px; the home has little content.
- [From other pages, adding now takes a step through the home] → accepted: it is the agreed scope.
