# Tasks

Read `design.md` first: what is marked **Found** fails in a way that is hard to diagnose.

## 1. Workers runtime

- [ ] 1.1 Change the dependencies (design §11; `better-sqlite3` leaves in 2.4) and add `cloudflare.config.ts` with the `DB` binding and its fixed id; verify `npm ci` and `npm run build` succeed
- [ ] 1.2 Add the environment module (design §9), first import of `vite.config.ts`; verify with unit tests of the folders, the switches and the refusal when `<HOME>/.wrangler` exists
- [ ] 1.3 Switch `vite.config.ts` to the Cloudflare adapter with `D1_STATE_PATH`; ignore `.cloudflare/` in git, ESLint and Prettier; verify with `src/project.test.ts` and a clean `git status --porcelain` after a build

## 2. Database on D1

- [ ] 2.1 Rewrite the database module: Drizzle on a D1 binding, `getDb()` from `cloudflare:workers`, the types in `src/app.d.ts`, and the helper that opens local D1 for scripts and tests; verify with unit tests of the default and custom location and of the foreign keys
- [ ] 2.2 Port the migrations and `scripts/migrate.ts`; verify new database, idempotence, generated migration, failure that applies nothing, and the existing test of rows kept by migration 0004
- [ ] 2.3 Make `catalog.ts`, `readChoices` and the server loads asynchronous, with `listCards` in one batch (design §5); verify that the existing tests pass with unchanged expectations, and add those of "Bounded database calls per page"
- [ ] 2.4 Move `schema.test.ts` to `node:sqlite` and remove `better-sqlite3` and its types; verify that the test passes and a search finds no use of the package

## 3. Load once

- [ ] 3.1 Remove the inbox and the shrinking from the reader, the validation and their tests, and accept only `.webp`; verify the "Photo id checks" and "Photo file checks" scenarios
- [ ] 3.2 Write the content in one batch, only when the content tables are empty (design §6); verify the scenarios of "Content loaded only once", "All or nothing import" and "First load holds exactly the content"
- [ ] 3.3 Port `content:import` and `data:update`; verify their scenarios in `command.test.ts`, including unchanged content and photo files
- [ ] 3.4 Update the CI job `content` to `D1_STATE_PATH`; verify with `src/ci.test.ts`

## 4. Photos from the build

- [ ] 4.1 Serve the photos from the build-time table (design §8); verify with unit tests of the lookup (stored names with a path, `constructor`, wrong section) and one photo under 4 KB

## 5. Adding suspended

- [ ] 5.1 Replace the save action with the 503 refusal and add the notice to the choice page, texts in `src/lib/labels.ts`; verify with unit tests of the action, the page and "No file writes"
- [ ] 5.2 Make `scripts/add-content.ts` print the message and exit 1; verify with a test that runs the command
- [ ] 5.3 Delete the modules listed in design §7 with their tests, and free `submit.ts` from `save`; verify that `npm run check`, `npm run lint` and the tests of the add core pass

## 6. Commands and end-to-end tests

- [ ] 6.1 Move `npm start` and `scripts/site.ts` to the preview server (strict port, `HOST`, `PORT`; no `ORIGIN` or `BODY_SIZE_LIMIT`); verify with `site-command.test.ts`
- [ ] 6.2 Port `e2e/support.ts` and `playwright.config.ts` to a `D1_STATE_PATH` per server; verify that `e2e/home.spec.ts` and `e2e/pwa.spec.ts` pass
- [ ] 6.3 Port `e2e/server.spec.ts`, `e2e/site-command.spec.ts` and `e2e/bundle.spec.ts` to the new scenarios, and add "Nothing written outside" and "Commands and site share the database"; verify that they pass
- [ ] 6.4 Port the page specs (photos through the ids of real photos) and reduce the saves of `e2e/add-wizard.spec.ts` to the refusal; verify that every file in `e2e/` passes

## 7. Documentation

- [ ] 7.1 Update `README.md` (description, stack, commands, variables, no native compilation, starting again by deleting the state folder, warning on `HOST`) and `docs/conventions.md`; verify with `src/project.test.ts` and by running the commands as written
- [ ] 7.2 Rewrite `docs/content.md` for the new source of truth (ADR 0005), with the YAML format only as the format of the first load; verify the "Documented" scenario of `content-add-save`
- [ ] 7.3 Update `docs/manual-steps.md`: remove the terminal command and the successful saves, add the refusal; verify that every scenario citing a manual step has one
- [ ] 7.4 Update the Purpose of the main specs that this change makes false (`app-runtime`, `database`, `content-import`, `content-files`, `content-add-save`, `content-add-terminal`, `site-add-wizard`, `site-photos`): only that section, since deltas cannot change it; verify with `npx openspec validate --all --strict`

## 8. Integration

- [ ] 8.1 Run lint, formatting, types and unit tests, then `npm start` on a new `D1_STATE_PATH` with the repository's content; verify that all pass and that `/schedario`, one recipe, one ingredient and their photos answer 200
