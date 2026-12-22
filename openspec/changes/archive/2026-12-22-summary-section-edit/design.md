## Context

`SummaryScreen.svelte` renders one row per question screen, each already ending with a "Modifica" to `row.screen.id`, plus one link per entry in the list and new ingredients rows. The list screens already edit, add and remove; the hub already lists the new ingredients.

## Goals / Non-Goals

**Goals:** one "Modifica" per summary section.

**Non-Goals:** changes to any other screen, to navigation or to the draft.

## Decisions

- **Only remove the per-entry links from the summary**, with the styles that only served them. The section link already points to the right screen, so no new route, path helper or label is needed.
- **Keep `summaryRows` and `EntryRow` unchanged.** An entry's `screen` is still used by the list screen, which shares the type; a separate summary type would be code for no behaviour.

## Risks / Trade-offs

- Changing one entry takes one more click (summary, list, entry) → accepted: it is the agreed behaviour.
- `site-photo-upload` edits the same component in parallel → this change stays inside the rows loop and its styles; the Resolver merges them.
