## Why

Nothing tests the site in a browser: what happens in the page (menu, cards, photo preparation) is checked by hand, with a long list of manual steps.

## What Changes

- Browser tests in Chromium and WebKit, each at 360 and 1280 px width, of three flows: sign-in and menu, adding a recipe with a photo, cards.
- They sign in with a ready-made session, not with Google, on the production build with the synthetic data.
- New npm scripts: `browsers:install` (downloads the browsers into the git-ignored `.cache/`) and `test:browser`.
- `test:browser` is a project check: CI (PR to `master`) and the staging workflow (push to `develop`) install the browsers and run it.
- Manual steps that the tests cover are dropped from `docs/manual-steps.md`, partly covered ones trimmed.
- The browsers do not start in the agents' sandbox: locally the tests run outside it, by the human or by an agent only when the human asks. `docs/conventions.md` says so.

Out of scope: fixing the "Indietro" arrow that covers the wizard's button at 360 px, other flows (invites, user management, ingredient adding on its own, shopping list, back button, home animation, service worker, install), visual and screenshot comparisons, animation timing, JavaScript-disabled runs, Firefox, real devices or touch emulation, uploading test reports, caching browsers in CI, changes to `AGENTS.md` or `docs/agents/`, any change to the site's behaviour.

## Capabilities

### New Capabilities

- `browser-tests`: the browser test run (engines, widths, session, data, browser location) and the flows it covers.

### Modified Capabilities

- `project-checks`: browser tests become a check; the HTTP end-to-end tests stay without browser.
- `ci-checks`: CI installs browsers and runs the browser tests.
- `dev-environment`: a browser is downloaded, only by `browsers:install`, inside the repository.
- `pwa-shell`: its manual scenarios no longer wait for browser tests.
- `card-index`, `ingredient-card`, `site-menu`, `site-add-wizard`: scenarios that cited a dropped or trimmed manual step now name the browser tests; behaviour unchanged.

## Impact

- `playwright.config.ts`, `package.json` scripts, new `tests/e2e/browser/`.
- `.github/workflows/ci.yml` and `staging.yml`: longer runs.
- Repository tests that assert "no browser": `src/ci.test.ts`, `src/project.test.ts`.
- Docs: `README.md`, `docs/conventions.md`, `docs/manual-steps.md`.
- No new dependency (`@playwright/test` is already there); no change under `src/` besides those tests.

## Dependencies

`move-e2e-tests`, `staging-site` (both merged).
