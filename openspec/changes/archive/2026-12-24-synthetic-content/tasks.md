## 1. Synthetic data

- [x] 1.1 Create `tests/fixtures/content/` (lists, ingredients, recipes, photos) as in the `content-files` scenarios of "Synthetic data"; add the unit test that imports it and checks those scenarios and the final form of the photos
- [x] 1.2 Point `paths.ts` at the fixtures; update `paths.test.ts`, `import.test.ts` (tests of the repository content; drop the starter-plurals test) and the photo check of `project.test.ts`

## 2. Removal

- [x] 2.1 Delete everything under `content/` except `templates/`; update the template comments that name removed paths or commands; check `fields.test.ts` and `serialize.test.ts` still pass
- [x] 2.2 Remove the `content:import` script; `command.test.ts`, `project.test.ts` and `tools-env.test.ts` follow
- [x] 2.3 In `.prettierignore` replace `content/` with `/content/` and `/tests/fixtures/content/`; update the test in `project.test.ts` to check both and that `src/lib/server/content/` is not ignored; format what `npm run format:check` reports

## 3. Deploy and CI

- [x] 3.1 Make `update-online-db.ts` apply migrations only and remove `update.ts`; tests for the `cloud-deploy` scenarios "The deploy loads no content" and "Failing migration"
- [x] 3.2 Remove the `content` job from `ci.yml` and its test in `ci.test.ts`

## 4. End-to-end tests

- [x] 4.1 Point the e2e specs that read the real data (`dev`, `site`, `bundle`, and any other that fails) at the fixtures, asserting they are not empty; run each changed file, one at a time

## 5. Docs

- [x] 5.1 `docs/content.md` (synthetic data, templates, no first load online, link to ADR 0008) and `README.md` (variables, setup)
- [x] 5.2 `docs/conventions.md` (CI without the content import) and `docs/manual-steps.md`: CI jobs; publishing steps 8–11 (a new database is empty, so there are no lists to check, and the limits test needs them first); ingredient names of the fixtures
- [x] 5.3 Update the `## Purpose` text of the main specs `content-files` and `content-import` (deltas do not carry it): the content files are the format of the data loaded locally, ADR 0008
- [x] 5.4 Run the local checks; `grep` for `content/` and `content:import` outside `openspec/changes/` and fix stale mentions (not `.claude/`)
