## Context

`--box-cream` is defined once in `src/app.css` and read through `var(--box-cream)` by the `.box` rule of `src/routes/schedario/+page.svelte` and the `.top-view` rule of `src/routes/+page.svelte`. Changing the one definition changes both surfaces together.

## Decisions

- **New value `#efe4cf`**, chosen by the human: lighter than `#d3c6ae` (the mean colour of the card edges in `box.png`) and closer to the site's paper (`--color-paper`, `#fbf3e2`). The cream is therefore no longer "taken from the drawing"; the comment in `src/app.css` and the spec say so. `--box-wood` is unchanged and still comes from the drawing.
- **Only the definition changes.** The two pages and the markup are not touched: they already use the property and no colour value.
- **Contrast.** `--color-ink` (`#4a3426`) on `#efe4cf` is about 9.2:1, above the 4.5:1 required. The existing contrast check in `src/app.css.test.ts` stays as it is and keeps passing with the new value.
- **Distinct from the paper.** The inside stays visibly different from the page background (`#fbf3e2`) and the wood frame separates them; checked by eye in the manual step.
- **No dependency, no ADR.**

## Risks

- The lighter inside is closer to the paper: the box could read less as an object. The wood frame (unchanged) keeps the edge; the human's look at 1280 px and 360 px before the merge (note in `tasks.md`) covers it, and the human has already chosen the value.
