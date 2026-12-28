## Context

- `BackButton.svelte` is fixed 1rem from the bottom, 3.5rem tall; `main.page` has `padding-bottom: 2rem`, so the end of a page can stay under it, out of reach of any scrolling.
- Integer limits live in two places: the field catalogue (`src/lib/add-content/fields.ts`, used by wizard, stored draft and save) and the import check (`src/lib/server/content/validate.ts`). `servings`, `prep_minutes`, `cook_minutes` have only a minimum.
- The summary's save action refuses on the declared `Content-Length`, then calls `request.formData()`.
- Photos are already shrunk when chosen (`shrink.ts`), with no limit on the chosen file.

## Goals / Non-Goals

See `proposal.md`.

## Decisions

### Room for the arrow: bottom padding of `main.page`
Raise it to at least 4.5rem (5.5rem leaves 1rem of air), in `src/app.css`. One global rule, pure CSS, also without JavaScript. It applies to the home too, which has no arrow but has its own fixed button at the bottom: a per-page exception is not worth it.
Alternatives: moving or shrinking the arrow (changes its specified look and position); padding only the wizard (other pages have controls at their end too).

### One definition of the limits
The maxima (30, 2880, 2880) are defined once in a pure module of `src/lib/` and used by both the catalogue and the import check, so the two cannot drift; the minima may stay where they are. The catalogue's `max` already gives the range error text, the save check and the dropping of a stored answer; only the three hints are rewritten. The import check already takes a maximum per field.
The database `check` constraints stay: drizzle-kit would rebuild `recipe` (`docs/conventions.md`). All writes go through one of the two checks.

### The servings control keeps its own limit
`maxServings = 99` in `recipe-view.ts` is how far a recipe can be rescaled, not how large a recipe can be. It is not tied to the new constant.

### Counting the body
The save action reads the body itself as a stream, adding up the bytes:
- up to 10 000 000, it keeps them, then parses the form from those bytes with the request's `Content-Type`;
- over it, it frees what it kept and goes on reading to the end, discarding (answering with the body unread can cut the connection), then answers 413;
- a read that fails answers 413 if already over, else 400, as today.

The header check is removed: one rule, one path. Memory is at most the limit plus the parsed form, well within a Worker. The reading is a small server function (in `src/lib/server/`) testable without the action; no new dependency.
Alternative: a `TransformStream` in front of `formData()` that errors over the limit; rejected because the parser would stop reading the body, which must be drained.

### Photos
No code change: the existing shrinking already meets the scope. A test with a large file pins it. The 10 MB limit applies to what is sent: 20 photos of 400 000 bytes and the texts stay below it.

## Risks / Trade-offs

- A recipe saved before this change over the limits stays in the database and is shown; a backup that holds it would be refused by the import at restore → accepted, fixed by hand if it ever happens.
- Browser tests do not run in the agents' sandbox → the stylesheet rule is also covered by a unit test; the click itself is checked by CI or by the human.
