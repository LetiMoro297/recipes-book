## Why

Seeing the site of the current branch takes four commands today (`npm run db:migrate`, `npm run content:import`, `npm run build`, `npm start`) plus opening a browser by hand, and forgetting the first two gives stale data. `npm run dev` does not even apply the migrations: after a pull that changes the schema or the content, `/schedario` answers an error 500 until the owner runs them by hand.

## What Changes

- New command `npm run site [browser]`: brings the data up to date, builds, starts the server and opens the site in the browser once the server answers:
  1. migrations, then content import; import errors are printed and the command goes on with the previous data, as `npm start` does;
  2. build;
  3. start the server (same `HOST` and `PORT` as `npm start`);
  4. open the site in the browser.
- The browser is a positional argument, `npm run site firefox` (no `--`). Default: Chrome. A browser that is unknown or not installed gives a warning, then the site opens in the system default browser.
- `npm run dev` runs the migrations and the content import first, with the same error rule, then starts the Vite dev server. This fixes the error 500 on `/schedario` after a pull.
- `README.md` documents the command, the changed `npm run dev` and the manual steps.

Out of scope:

- Photos: from a worktree there are none (`data/photos` is git-ignored); accepted, nothing special is done.
- Platforms other than macOS: the browser is opened with the macOS `open` command; elsewhere the command warns and the site stays served at its address.
- Browsers beyond the small known list (see design), watch mode, restart on changes, choosing the port with an option, any change to the server, the import or the migrations themselves.

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `app-runtime`: new requirement "Site command" (`npm run site`).
- `content-import`: new requirement "Data update before start and dev" (`npm run data:update`, run by `npm start`, `npm run dev` and `npm run site`).
- `dev-environment`: "Nothing written outside the repository" no longer says that no project command launches a browser (`npm run site` does); "README documents the project" covers the new commands.

## Impact

- New: `scripts/site.ts`, `src/lib/server/site-command.ts` and its unit test, `e2e/site-command.spec.ts`.
- Changed: `package.json` (scripts `data:update`, `dev`, `start`, `site`), `e2e/support.ts` (a helper to run `npm run dev` if needed), `README.md`.
- No new dependency, no schema change, no new ADR (technical tooling only).
