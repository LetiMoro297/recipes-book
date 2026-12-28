## 1. Tests without Markdown

- [x] 1.1 `src/project.test.ts`: remove every case that reads a `.md` file and the unused helpers.
- [x] 1.2 `src/ci.test.ts`, `src/staging.test.ts`: list the six check commands in the test; remove the `docs/manual-steps.md` case of `staging.test.ts`.
- [x] 1.3 `src/deploy.test.ts`: remove the "Publishing online" case. `src/lib/add-content/fields.test.ts`: read the YAML templates only. Delete `src/pr-template.test.ts`.
- [x] 1.4 `grep -rn "\.md" src tests` shows no file read by a test.

## 2. Temporary folders

- [x] 2.1 One folder per run for both `tempDir` helpers, removed by the Vitest and Playwright teardowns (design, "Temporary folders").
- [x] 2.2 Check: `.cache/test/` has the same entries before and after `npm run test:unit`, after a run with a test made to fail on purpose, and with a folder of "another run" placed there, which stays.
- [x] 2.3 `src/githooks.test.ts`: create its folder with `tempDir()` instead of `mkdtempSync` in `tmpdir()`.

## 3. Service worker and `.npmrc`

- [x] 3.1 Delete `src/service-worker.ts` and its `tsconfig.json` exclusions; add `static/service-worker.js`.
- [x] 3.2 Unit test of the script's behaviour; in `tests/e2e/pwa.spec.ts` check that it is served and that `/` registers no worker. Run `npm run test:e2e -- tests/e2e/pwa.spec.ts`.
- [x] 3.3 Remove `devdir` from `.npmrc` and its assertion in `src/project.test.ts`.

## 4. Documentation

- [x] 4.1 Create `docs/publishing.md` with the moved sections and "Going back" (design).
- [x] 4.2 Rewrite the browser checks of `docs/manual-steps.md` (design); remove the moved sections, the service worker step and `devdir`.
- [x] 4.3 Shorten `README.md`; move the image instructions to `docs/conventions.md`.
- [x] 4.4 Point every link and comment to the new places (`docs/conventions.md`, `docs/content.md`, `docs/google-login.md`, `.github/workflows/deploy.yml`, `staging.yml`); no mention of the service worker or `devdir` is left in the docs.
- [x] 4.5 In `openspec/specs/dev-environment/spec.md`, Purpose: drop "and what the README documents".

## 5. Checks

- [x] 5.1 Local checks pass; `openspec validate tests-docs-cleanup --strict` passes.
