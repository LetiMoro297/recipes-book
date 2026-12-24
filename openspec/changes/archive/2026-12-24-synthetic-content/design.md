## Context

`content/` holds both the real content and the templates. Three things load or check it: `data:update` (dev, preview, e2e), the deploy (`updateDatabase`: migrations, then import) and the CI job `content`. `defaultContentPath()` / `defaultPhotosPath()` point at it.

## Goals / Non-Goals

**Goals:** no real content in the working tree; local runs and tests still start with data; synthetic data can never reach the online database.

**Non-Goals:** see "Out of scope" in the proposal.

## Decisions

- **Layout.** `tests/fixtures/content/` has the same layout as before, with `photos/{recipes,ingredients}/` inside. Only the two defaults in `paths.ts` change; `CONTENT_PATH` and `PHOTOS_PATH` keep working. Changing the defaults, instead of setting variables in npm scripts, keeps `dev`, `preview` and e2e identical.
- **The loader stays, its npm script goes.** `data:update` keeps calling `scripts/import-content.ts`, with the same output and exit codes. Tests of the command call the script directly.
- **The deploy only migrates.** `scripts/update-online-db.ts` runs the migrations and nothing else; `updateDatabase` in `src/lib/server/db/update.ts` has no reason left to exist and goes. The online path must not import the content modules: this is what keeps the fixtures offline. The "all or none" behaviour of a failing migration stays covered by a test.
- **A unit test replaces the CI job.** It imports the fixtures into a throw-away database and checks the features of the spec scenarios. It runs in the `checks` job and locally.
- **Synthetic data.** Invented, short, plausible Italian; not a renamed copy of the real files. Besides the spec scenarios, make it usable for [`docs/manual-steps.md`](../../../docs/manual-steps.md), and update the names those steps quote (`Aglio`, `Pasta`).
- **Photos.** Small flat drawings or colour blocks as WebP, made once with `sharp` (already a dev dependency). No generator script is committed.
- **Templates.** Only the comments that name `content/...` paths or `npm run content:import` change: paths are relative to a content folder, the command is `npm run data:update` on an empty database. Active lines do not change.
- **Prettier.** `content/` in `.prettierignore` matches any folder of that name, so `src/lib/server/content/` is not checked today. It becomes `/content/` plus `/tests/fixtures/content/`: only the data stays ignored. The code the check then reports is reformatted with `prettier --write`, with no other edit.

## Risks / Trade-offs

- A new online database cannot take any recipe or ingredient until its lists are inserted by hand → accepted by the human; the publishing guide says so.
- Tests that relied on the real data could pass vacuously (e.g. a loop over no file) → the tests that iterate over the fixtures assert there is at least one item.
- A local database already loaded keeps the real content; the fixtures appear only in an empty one → the README already explains how to start again.
