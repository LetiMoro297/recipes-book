## 1. Setup and sandbox check

- [x] 1.1 `package.json`: scripts `browsers:install` and `test:browser`, `test:e2e` limited to the project `e2e` (design, "One config" and "Browsers and temporary files"). `playwright.config.ts`: the five projects, the shared cookie header only on `e2e`, `CONTENT_PATH` and `PHOTOS_PATH` set to the fixtures. Make sure lint, formatting, types and unit tests ignore `.cache/`. Check: `test:e2e` still runs the current specs only.
- [x] 1.2 Install the browsers and run a minimal test in each engine in the sandbox, for the answer of design, "Local runs" (stop and ask before running outside it or if anything would be written outside the repository). Verify the install leaves nothing outside `.cache/` and `git status` clean.
- [x] 1.3 `docs/conventions.md`: how to install and run the browser tests, that the browsers do not start in the agents' sandbox (with the reason for each engine), who may run them locally (design, "Local runs") and that CI runs them; table row "Browser tests", the e2e notes and the CI and staging text. `README.md`: stack and setup. Update the test in `src/project.test.ts` that reads this text.

## 2. Browser tests

Do not run the browser tests unless the human asks (design, "Local runs"); for this change, see design, "Verification of this change".

- [x] 2.1 Shared helpers in `tests/e2e/browser/`: a signed-in context with its own session (guest or owner), a name unique per project. Test: with no session `/` ends on `/accesso`, with one it shows ☰, at the project's width.
- [x] 2.2 `menu.spec.ts`: scenarios of "Sign-in and menu flow".
- [x] 2.3 `add-recipe.spec.ts`: scenarios of "Add a recipe flow", with an existing fixture photo.
- [x] 2.4 `cards.spec.ts`: scenarios of "Recipe card flow".
- [x] 2.5 `cards.spec.ts`: scenarios of "Ingredient card flow where there is room" and "Ingredient name where there is no room".
- [x] 2.6 Read the tests against the scenarios and the app's source (selectors, texts, waits on observable states, no fixed delay); lint, formatting and types pass.

## 3. CI and docs

- [x] 3.1 `ci.yml` and `staging.yml`: install and browser test steps, timeout (design, "CI"). Update `src/ci.test.ts` (and the staging test if it lists the steps) to assert the delta of `ci-checks`.
- [x] 3.2 Update `src/project.test.ts` to "Browsers downloaded only on request" and to the new scripts and projects.
- [x] 3.3 `docs/manual-steps.md`: drop and trim the steps of design's table, new introduction, "CI (first PR)" says the `checks` log shows the browser tests. Keep the repository tests that read this file passing (`src/project.test.ts` expects the old introduction).
- [x] 3.4 Run the local checks (not `test:browser`), `npm run test:e2e -- tests/e2e/home.spec.ts` and `npx openspec validate browser-e2e --strict`.

## 4. Evaluation findings

- [x] 4.1 `docs/manual-steps.md`, "Repository": step **Browser install**: after `npm run browsers:install`, Chromium and WebKit are under `.cache/ms-playwright/`, `git status --porcelain` is empty, and the user's Playwright cache and temporary folder have nothing new.
- [x] 4.2 Same section: step **Browsers missing**: with `.cache/ms-playwright/` moved away, `npm run test:browser` fails asking to install the browsers and downloads nothing; move the folder back. Say to use `npm run browsers:install`, not the command Playwright suggests, which installs outside the repository.
- [x] 4.3 Run the local checks and `npx openspec validate browser-e2e --strict`.
