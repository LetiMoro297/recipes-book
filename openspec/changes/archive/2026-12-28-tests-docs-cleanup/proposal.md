## Why

Tests that read Markdown make every documentation edit a code change, and the manual steps have grown too long to be run. Test runs leave over 100 folders behind, `.npmrc` carries a setting npm is dropping, and the service worker does nothing.

## What Changes

- No test reads a Markdown file. Those checks and the spec requirements asking for them go; the CI and staging tests list the project check commands themselves.
- `README.md` is shortened.
- `docs/manual-steps.md` is split: publishing, staging and the backup steps move to `docs/publishing.md`, with a new short part on going back to the previous version, recovering the database and signing the owner out of a lost phone. The browser checks shrink to about ten, done before a release.
- A test run deletes its own temporary folder, also after a failure, without touching a parallel run's.
- `devdir` is removed from `.npmrc`.
- The service worker is removed; browsers that have it drop it on their next visit. Manifest and icons stay.

## Dependencies

None. `wizard-limits`, `photo-cache-headers` and `card-link-contrast` depend on this change.

## Out of scope

- Process documents and `.claude/` (e.g. the `rm -rf .cache/test/*` rule of `.claude/settings.json`).
- A rule on migrations working with the previous code: only how to go back is documented.
- Any offline behaviour.
- Folders already left in `.cache/test/`, and the throw-away database `data/e2e-d1`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `project-checks`: no test reads Markdown; test runs clean up; manual steps cited by scenarios need not be listed.
- `ci-checks`: the check commands are listed in the spec and the test; documentation requirements removed.
- `staging-site`: same checks as CI; documentation requirement removed.
- `pwa-shell`: stub service worker replaced by the removal of the old one.
- `dev-environment`: no node-gyp folder setting; documentation requirements removed.
- `git-hooks`, `browser-tests`, `cloud-deploy`, `yaml-backup`, `content-add-save`, `content-add-core`: documentation requirements or mentions removed.
- `pr-template`: retired, all its requirements only describe a Markdown file.

## Impact

- Tests: `src/{project,ci,staging,deploy,pr-template}.test.ts`, `src/lib/add-content/fields.test.ts`, the test temporary folder helpers, `vite.config.ts`, `playwright.config.ts`, `tests/e2e/pwa.spec.ts`.
- App: `src/service-worker.ts` removed, `static/service-worker.js` added, `tsconfig.json`.
- Docs: `README.md`, `docs/{manual-steps,publishing,conventions,content,google-login}.md`, comments in `.github/workflows/{deploy,staging}.yml`.
- `.npmrc`. No new dependency.
