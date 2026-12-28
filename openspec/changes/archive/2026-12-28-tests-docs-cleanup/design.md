## Context

- Markdown is read by `src/{project,ci,staging,deploy,pr-template}.test.ts` and `src/lib/add-content/fields.test.ts`; no other test reads it.
- Test temporary folders come from two helpers (`src/lib/server/db/temp-dir.ts`, `tempDir` in `tests/e2e/support.ts`), both writing straight into `.cache/test/`, and from `src/githooks.test.ts`, which makes its own with `mkdtempSync` in `tmpdir()`. `tests/e2e/deploy.spec.ts` uses the first helper under Playwright.
- SvelteKit registers `src/service-worker.ts` as `/service-worker.js`. It has no `fetch` handler and caches nothing.

## Goals / Non-Goals

**Goals:** the six points of the proposal. **Non-Goals:** its "Out of scope" list.

## Decisions

### Tests and Markdown
- Delete the test cases that read Markdown, whole `pr-template.test.ts` included. Nothing replaces them.
- `ci.test.ts` and `staging.test.ts` each list the six commands, instead of reading the table of `docs/conventions.md`.
- `fields.test.ts` checks the keys against the two YAML templates only.
- `pr-template` is retired (`retire_capabilities` in `.openspec.yaml`).
- About 150 scenarios cite a step of `docs/manual-steps.md`. They are not rewritten: the modified "Spec scenarios covered by tests" says how to read them. Rewriting them would copy most specs into this change.

### Temporary folders
- One folder per run under `.cache/test/`, its path passed to the workers through one environment variable. Both helpers create inside it, so the unit helper also works under Playwright. `src/githooks.test.ts` uses `tempDir()` too.
- The runner removes it at the end: the teardown of a Vitest `globalSetup`, and Playwright's `globalTeardown`. Both run after failed tests. Cleaning test by test was rejected: every caller would have to remember it.
- Playwright loads its config in every worker: the folder is chosen once, as `E2E_PORT` is.
- Creating it on first use leaves nothing behind when a run stops before any test.

### Service worker
- `src/service-worker.ts` is deleted, and its exclusions in `tsconfig.json`.
- `static/service-worker.js` takes the same address: on install it skips waiting, on activate it unregisters. A file in `static/` is served but not registered by SvelteKit.
- How it goes away: on a visit the browser re-fetches the registered address, sees new bytes, installs them, and they unregister. Deleting the address would not do it: a failed update keeps the old worker.
- The file stays: a browser may come back much later. It is a few lines.

### `.npmrc`
`devdir` goes. Consequence: if a native module ever has to be compiled, node-gyp puts its headers in the user's home. `npm ci` compiles nothing today.

### Documentation
- `README.md`: at most about 60 lines. Keeps description, stack, setup and run (commands, hooks, variables, the warnings on network access and data loss) and the documentation index. The page-by-page description goes: the specs hold it. The instructions to redraw the icons and the home box move to `docs/conventions.md`, section "Images".
- `docs/publishing.md`: "Publishing online", "Staging site", "Backup" (first run; the description stays in `docs/content.md`) and "Going back". Headings are kept, so anchors only change file.
- `docs/manual-steps.md`: the browser checks become one list of about ten, "before a release", one or two lines each. "Repository", "Git hooks" and "CI (first PR)" are not browser checks and stay, without `devdir`.

The browser checks:
1. Look and diet colours on home, card index, recipe and ingredient pages, at 360 and 1280 px.
2. Access: the owner invites, a second Google account enters and has no "Gestione utenti".
3. Menu: opens, closes, works from the keyboard.
4. Home: the box opens and lands on the card index; at once with reduced motion.
5. Card index: a tab opens its card; click outside, Escape and Back close it.
6. Ingredient card beside a recipe card and a recipe page.
7. Recipe: servings rescale the quantities; the shopping list opens and closes.
8. On a phone: add a recipe with a new ingredient and a photo.
9. A draft survives closing the tab and resumes.
10. Back button: goes up one level, faded while a card is open.
11. Install as an app: the chest icon, its own window.

### "Going back" (about half a page in `docs/publishing.md`)
- **Previous version**: Cloudflare dashboard > "Workers & Pages" > `recipes-book` > "Deployments" > ⋯ of the earlier version > "Rollback". It changes the code only, not the database; the next push to `master` publishes again, so also revert in git. If the release had a migration and the old code fails, restore the database too.
- **Database**: D1 Time Travel, any minute of the last 7 days on the free plan. Cloudflare documents it from the command line, not the dashboard: `node --import ./src/lib/server/db/tools-env.ts node_modules/.bin/cf d1 time-travel restore <database id> --timestamp <ISO time>` (the `--import` keeps the files of `cf` inside the repository, which plain `npx cf` does not), with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` set in the terminal, never in a file (a temporary token, deleted after; typed through `read -rs`, out of the shell history). It overwrites everything and loses what was added since; the bookmark it prints undoes it. Older than that: the `backup` branch, which nothing imports.
- **Lost phone**: first remove the phone from the Google account, or it can sign in again. Then D1 "Console" of `recipes-book`: `DELETE FROM session WHERE user_id = (SELECT id FROM user WHERE email = '<owner email>');`. Every device of the owner is signed out.

Sources: <https://developers.cloudflare.com/d1/reference/time-travel/>, <https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/>.

## Risks / Trade-offs

- [Documentation can drift with no test] → review by the Evaluator.
- [The restore command was not run] → the human has not tried it either; the document links the source.
- [A killed run leaves its folder] → accepted; it is one folder under `.cache/`.
- [The old worker's removal is not tested in a real browser] → it caches and intercepts nothing, so a leftover is harmless.
