## Why

The human wants to add a recipe or an ingredient without writing YAML by hand. The core (`content-add-core`) gives the questions, the draft and the check; `save` (`content-add-save`) writes. What is missing is a front end the person can use today: a guided terminal command.

## What Changes

- New command `npm run content:add` (`scripts/add-content.ts`, a thin entry) and its logic under `src/lib/server/add-content/`: it asks recipe or ingredient, then the questions of the core one at a time, reports a wrong answer at once, builds the draft, creates the missing ingredients after the whole recipe, shows a summary with the check's errors, and calls `save` after the final confirmation.
- Questions, hints and order come from the core's catalogue, so the site wizard will have the same ones.
- The command writes nothing itself: only `save` writes. It prints where to drop the photo and that the files are not committed.
- Docs: `README.md` (the command), `docs/content.md` ("Adding content"), `docs/manual-steps.md` (a manual run).

## Out of scope

- Photos (the command only says where to drop the photo), editing an existing recipe or ingredient, git (the human commits).
- Extending units, tools, courses or categories: the person chooses among those of the database.
- The site wizard (`add-site-wizard-*`), a localhost guard or a login.
- New runtime dependency (`node:readline` only), new ADR.

## Dependencies

`add-content-save` (done; it includes `add-content-core`). Independent of `add-site-wizard-shell`.

## Capabilities

### New Capabilities
- `content-add-terminal`: the guided terminal command for adding a recipe or an ingredient.

### Modified Capabilities
None.

## Impact

New files `scripts/add-content.ts`, `src/lib/server/add-content/terminal.ts`, `terminal-io.ts` and their tests; a `content:add` entry in `package.json`; the three docs above. No schema, content or site change.
