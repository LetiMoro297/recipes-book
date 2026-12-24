## Context

`playwright.config.ts` runs `tests/e2e/*.spec.ts` as HTTP tests against one `vite preview` server on a throw-away database (`data/e2e-d1`), with a session inserted by `global-setup.ts` (`signIn()` in `support.ts`). No browser is installed anywhere. CI and staging run the checks of the `docs/conventions.md` table.

## Goals / Non-Goals

**Goals:** browser coverage of three flows in two engines and two widths, reusing the server, data and session of the existing suite; nothing written outside the repository by the download.

**Non-Goals:** see the proposal.

## Decisions

**One config, separate projects and scripts.** `playwright.config.ts` defines the project `e2e` (the current specs, no browser) and `chromium-360`, `chromium-1280`, `webkit-360`, `webkit-1280` over `tests/e2e/browser/`. `test:e2e` selects `e2e`, `test:browser` the other four. A second config file would copy port, session, environment and server setup. One script for both would make the HTTP tests need browsers.

**Viewports.** 360 × 740 and 1280 × 800, desktop engine profiles: the scope asks for widths, not devices.

**Full Chromium, not the headless shell.** The Chromium projects set `channel: 'chromium'`: on macOS the GPU process of the headless shell crashes and takes the browser with it.

**Browsers and temporary files inside the repository.** Both scripts set `PLAYWRIGHT_BROWSERS_PATH` to `$PWD/.cache/ms-playwright` and `TMPDIR` to `$PWD/.cache/tmp` (created by the script): Playwright downloads and creates browser profiles in the temporary folder. They are set in the npm scripts, not in the config, because Playwright reads the path before loading it and `playwright install` never loads it. `browsers:install` is `playwright install chromium webkit`; extra arguments pass through (`-- --with-deps`).

**Session.** Each test that needs one calls `signIn('data/e2e-d1', …)` with its own token and level (the owner: `email: ownerEmail`) and adds the `session` cookie to its browser context. Not the shared session: "Esci" deletes it server-side. The shared `extraHTTPHeaders` cookie is for the `e2e` project only, so a browser visitor is really signed out.

**Data.** The web server sets `CONTENT_PATH` and `PHOTOS_PATH` to the fixtures explicitly, so a local setting cannot change what the tests see. Tests read fixture content (e.g. `risotto-alla-zucca`) and never change it. What a test adds has a name unique to its project: the four projects share one database, `workers: 1` stays.

**Photo.** The test uploads an existing fixture photo of `tests/fixtures/content/photos/`; no new binary file.

**CI.** Same job `checks` (the `master` ruleset requires it): a step `npm run browsers:install -- --with-deps` and a step `npm run test:browser`, after the HTTP tests. `staging.yml` copies them, as it copies the other checks. Timeout of the job: 30 minutes. `--with-deps` installs system libraries on the throw-away runner with its package manager: the only thing outside the checkout, and not a browser. No `actions/cache` or report upload: the workflows keep only official checkout and setup-node.

**Local runs.** The browsers do not start in the agents' sandbox; outside it they do. Locally the tests are run by the human in a normal terminal, or by an agent outside the sandbox only when the human asks, each time: macOS may write under `~/Library` despite the variables above. CI runs them as before. `docs/conventions.md` says so.

**Verification of this change.** A full run on `ef80f0e`, outside the sandbox at the human's request, passed (66 passed, 14 skipped, 0 failed): log in `.cache/browser-run.log` of the change's worktree (git-ignored). The Evaluator does not run the browser tests: it judges the scenarios that need a run from that log and by reading. The log stands for the code of `ef80f0e`; later changes to documents or artifacts, and to the unit test that reads the documents, do not invalidate it.

**Keyboard submit in the wizard.** At 360 px the fixed "Indietro" arrow can cover the wizard's bottom right button, also scrolled to the end: a site bug, noted in the roadmap and not fixed here. The add-recipe test presses Enter on "Avanti", "Salta" and "Salva la ricetta", so it does not check that they can be clicked.

**Manual steps dropped.** A step is dropped only when the tests, with any other step that stays, cover all of it; a partly covered one keeps the rest.

| Section | Dropped | Trimmed to what is not tested |
|---|---|---|
| Menu | Mouse (the drawer's side and dimming are in "Slide and reduced motion") | Keyboard and focus: Tab order, Space opens, closing by tabbing out, `aria-expanded`. Esci: look |
| Aggiungi | Home button | Saving: "Avanti" and "Salva la ricetta" work with a click or tap, at 360 px too (known to fail where the arrow covers them) |
| Card index | Unknown id | Open and close: the movements. Click inside, outside and Escape: the slide back. Direct address: the card at rest at once, and closing it (not tested from a direct address). Leaving the page: no movement |
| Ingredient card | Open from the card index, Replace, Narrow screen, Link to the full page, Click and Escape on a recipe page, Ingredient card first, Back with both cards open | Open from the recipe page: the page is not dimmed and does not move |

All other steps stay (look, motion, keyboard Tab order, phone photos, JavaScript disabled, install). The introduction says that the browser tests check part of the browser behaviour and these steps the rest.

**Main-spec scenarios.** A scenario that cited a dropped or trimmed step now names the browser tests, plus the step that still checks the rest. Titles keep "(manual)": OpenSpec refuses to rename a scenario of a modified requirement, so the text says how each is checked. The browser tests use fixture ingredients where a scenario names others: the behaviour is the same.

**Install and missing browsers: manual steps.** "Install location" and "Browsers missing" are not automated: a test would have to download the browsers, or build the app to see Playwright refuse to start.

## Risks / Trade-offs

- [Agents cannot run the browser tests on their own] → they check changes by lint, formatting, types and reading; CI runs them, or the human asks for a run.
- [WebKit does not Tab to links by default] → no test relies on Tab order.
- [Flaky animations] → tests wait for observable states, never fixed delays; no retries.
- [CI gets slower: 4 projects, a download each run] → three spec files only.
