## Why

The site is published: the content is in the online database, copied weekly to the `backup` branch. The files in `content/` that loaded it are an out-of-date copy of real recipes and photos. Development and tests need data that is not the real one ([ADR 0008](../../../docs/adr/0008-no-real-content-in-the-repository.md)).

## What Changes

- Remove the real recipes, ingredients, lists and photos from `content/`. `content/templates/` stays.
- Add synthetic data in `tests/fixtures/content/`. It becomes the default of `CONTENT_PATH` and `PHOTOS_PATH`, so `npm run dev`, `npm run data:update` and the tests load it into an empty database. The loading code stays.
- Remove the npm script `content:import`.
- **BREAKING**: the deploy loads no content; it only applies migrations. A new, empty online database has no courses, units, categories or tools (accepted by the human).
- Remove the CI job `content`; a unit test checks the synthetic data.
- Fix `.prettierignore`: only the root `content/` and `tests/fixtures/content/` are ignored, so `src/lib/server/content/` is format-checked; format what the check reports.
- Update docs, template comments that name removed paths or commands, and ADRs (0008 supersedes 0005).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-files`: synthetic data, `content/` holds only templates, new default paths.
- `content-import`: run through `data:update` or the script, no npm script of its own.
- `cloud-deploy`: no first load.
- `ci-checks`: no `content` job.
- `app-runtime`: no `content:import` script.
- `site-photos`, `yaml-backup`: wording that pointed at `content/`.

## Impact

`content/`, `tests/fixtures/content/`, `package.json`, `scripts/update-online-db.ts`, `src/lib/server/db/update.ts`, `src/lib/server/content/paths.ts`, `.github/workflows/ci.yml`, `.prettierignore`, formatting of `src/lib/server/content/`, unit and e2e tests that read the real data, `README.md`, `docs/`. No new dependency, no schema change. Existing databases (online and local `data/`) are untouched.

## Dependencies

None.

## Out of scope

- Rewriting git history or touching the `backup` branch: the real content stays there.
- Moving `e2e/` (`move-e2e-tests`), marking fixed codes and free text in the templates (`template-comments`), the staging site and its reset (`staging-site`).
- A way to create the lists in a new database.
- The local `data/` folder.
- `.claude/skills/pr-description/SKILL.md`, which mentions `content/`: process documents change only in a process session.
