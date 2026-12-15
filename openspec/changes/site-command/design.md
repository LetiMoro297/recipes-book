## Context

- `package.json`: `start` is `npm run db:migrate && (node scripts/import-content.ts || echo 'Content import failed: starting with the previous data.') && HOST=${HOST:-127.0.0.1} node build`; `dev` is `vite dev`; `content:import` is `node scripts/import-content.ts`, which itself applies the migrations and sets exit code 1 on import errors.
- Node 26 runs the `.ts` scripts directly. `scripts/*.ts` import from `src/lib/server/`; Vitest only looks at `src/**/*.test.ts`.
- `e2e/support.ts` has `start(env)` (spawns `npm start`), `freePort`, `reachable`, `waitUntilReachable`. Playwright is only a test runner: no test may open a real browser.
- The photos folder `data/photos` is git-ignored, so a worktree has none; accepted (human's decision).

## Goals / Non-Goals

**Goals:**
- One command to see the current branch's site in a browser, and `npm run dev` that never serves an out-of-date schema or data.
- One definition of "migrate, then import, tolerate import errors" shared by `start`, `dev` and `site`.

**Non-Goals:** see "Out of scope" in `proposal.md`.

## Decisions

### `data:update`: the shared data step

New npm script `data:update`: `npm run db:migrate && (node scripts/import-content.ts || echo 'Content import failed: continuing with the previous data.')`. `start` becomes `npm run data:update && HOST=${HOST:-127.0.0.1} node build`; `dev` becomes `npm run data:update && vite dev`; `site` begins with it. Behaviour of `npm start` is unchanged (migration failure stops; import failure is printed and tolerated). Plain npm scripts, no new file: the chain is the same shape `start` already has.

Alternative: put migrations and import inside `scripts/site.ts` and a new wrapper for `dev`: more code, and `start` would still duplicate the chain.

### `site`: shell chain then one Node script

`"site": "npm run data:update && npm run build && node scripts/site.ts"`. npm appends the positional arguments to the end of the command line, so `npm run site firefox` runs `node scripts/site.ts firefox` (verified by the human; no `--` needed). The order is the human's: data, build, server, browser. A failing migration or build stops the chain before the server.

`scripts/site.ts` does, in order:
1. Reads the browser argument (`process.argv[2]`) and resolves it (see below); an unknown name warns now, before the server starts.
2. Computes the URL: `http://<host>:<port>`, port from `PORT` (default 3000), host from `HOST` unless unset or a wildcard (`0.0.0.0`, `::`), in which case `localhost`.
3. If something already accepts connections on that port, prints an error and exits 1: otherwise the poll below could succeed against another server while the new one dies with `EADDRINUSE`, and the browser would open the wrong site.
4. Starts the server as a child process, `node build`, with `HOST` defaulting to `127.0.0.1` exactly as in `start`, output inherited.
5. Polls `GET /` every 200 ms until it answers 200, for at most 30 s. If the child exits first, or the time runs out, it stops the child, prints an error and exits 1 without opening anything.
6. Opens the browser (below), then stays attached: it prints the URL and "Ctrl+C to stop", forwards SIGINT and SIGTERM to the child, and exits with the child's exit code when the child ends.

### Opening the browser

Pure functions in `src/lib/server/site-command.ts`, unit-tested:
- `resolveBrowser(arg)`: case-insensitive lookup in a small table of macOS app names: `chrome` → `Google Chrome` (the default when `arg` is missing), `firefox` → `Firefox`, `safari` → `Safari`, `edge` → `Microsoft Edge`, `brave` → `Brave Browser`. Returns `{ app }`, or `{ warning }` for an unknown name (listing the known ones) meaning "use the default browser".
- `siteUrl(env)`: step 2 above.

The script runs `open -a <app> <url>`; if that fails (app not installed, `open` exits non-zero) it prints a warning naming the browser and runs `open <url>` (system default browser). If `open` itself cannot be run (non-macOS), it warns and prints the URL; the server keeps running. The `open` command is looked up on `PATH`, with no platform check, so the tests can put a fake `open` first on `PATH`: no real browser is ever launched by a test.

Alternatives: the npm package `open` (a new runtime dependency for one macOS call; rejected); an environment variable naming the opener (an undocumented knob; the `PATH` lookup does the same without one); Playwright's browsers (not installed, by design).

### Tests

- Unit: `resolveBrowser` and `siteUrl`.
- E2E, no browser: `e2e/site-command.spec.ts` runs `node scripts/site.ts` against the existing build (`npm run test:e2e` has built it), on a free port and a throw-away database, with a temporary directory first on `PATH` holding a fake `open` script that appends its arguments to a file and, when asked, records whether `GET /` answered at that moment or exits non-zero. It also runs `npm run data:update` with invalid fixtures and `npm run dev` on a free port (`-- --port <n> --strictPort`) with a database that has no migration applied. Starting `vite dev` in a test is the one slow case: if it proves unreliable, ask the Orchestrator before replacing it by a manual step.
- The full `npm run site` chain (including the build) and the real browser are manual steps in `README.md`.

## Runtime dependencies

None. Node's standard library (`node:child_process`, `node:net`, `fetch`) is enough.

## Risks / Trade-offs

- `npm run dev` now needs `data/` writable and valid content-or-previous-data at start; an import failure never blocks it. A schema-changing pull applies the migration at the next `npm run dev`.
- The 30 s limit is a guess for the server's start-up on a small app; the server needs well under a second after the build.
