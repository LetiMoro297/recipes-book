# Recipes Book

## Description

A personal recipes book: a single-user web app (PWA) that runs on the owner's own
machine. No login: the server listens on loopback only unless told otherwise.
Product decisions and their reasons: [`docs/adr/`](docs/adr/).

## Stack

- Node 26 (`.nvmrc`), npm
- SvelteKit 3 + Svelte 5 + TypeScript, built with `adapter-node`
- SQLite (`better-sqlite3`) through Drizzle ORM, migrations with Drizzle Kit
- PWA: web app manifest, icons, stub service worker
- ESLint, Prettier, `svelte-check`, Vitest (unit), Playwright (e2e, used only as an HTTP-level test runner: no browser is installed or launched)

## Coding conventions

- TypeScript in strict mode; no `any` without a justifying comment.
- Svelte 5 runes syntax; no legacy `$:` or stores in new code unless a library requires them.
- Server-only code (database, file access, secrets) lives in `src/lib/server/` or in `*.server.ts`
  files (e.g. `+page.server.ts`); client code never imports it. Types and pure functions shared by
  server and client live in `src/lib/`, outside `server/`.
- Schema changes only through the Drizzle schema plus a generated migration (`npm run db:generate`);
  never edit an applied migration, never change the database by hand.
- Unit tests next to the code as `*.test.ts`; e2e tests in `e2e/`.
- Formatting and lint rules are enforced by the checks, not by review.
- Every tool that scans the project must ignore `.worktrees/` (session and change worktrees live there, and it is git-ignored).
- Commits: Conventional Commits (see `AGENTS.md`).

## Setup and run

Nothing is written outside the repository: the npm cache and node-gyp headers live in `.cache/` (git-ignored), configured by the committed `.npmrc`.

```sh
nvm use                # Node 26, from .nvmrc
npm ci
npm run db:migrate     # creates data/recipes.db and applies the migrations
npm run build
npm start              # applies pending migrations, then serves http://localhost:3000
```

`npm ci` runs `node-gyp rebuild` for `better-sqlite3` (npm does it because the package has a
`binding.gyp`), which needs the Xcode command line tools and downloads the Node headers from
nodejs.org into `node_modules/better-sqlite3/.cache/node-gyp`: inside the repository. The package also
ships prebuilt binaries: `npm ci --ignore-scripts` skips the compilation and uses them.

| Variable        | Default           | Meaning                                                              |
| --------------- | ----------------- | -------------------------------------------------------------------- |
| `DATABASE_PATH` | `data/recipes.db` | SQLite file (its directory is created if missing)                    |
| `HOST`          | `127.0.0.1`       | Interface to listen on. The app has no login: change it deliberately |
| `PORT`          | `3000`            | Port to listen on                                                    |

`npm run dev` starts the Vite dev server. `npm run db:generate` generates a migration after a
schema change in `src/lib/server/db/schema.ts`.

## Manual steps

Browser behaviour has no automated test until a future CI change adds browser tests.

### Service worker (production build)

Run `npm run build && npm start`, open `http://localhost:3000` in Chromium and open DevTools >
Application > Service Workers. The worker `/service-worker.js` must be activated; reload the page: it
must control the page and the page content must be unchanged.

### Install as a PWA

On the same page, the install icon appears in the address bar of Chromium (Chrome, Edge, ...).
Installing opens the app in its own window. Installing from the iPhone home screen needs HTTPS and is
not supported yet.

### Caches stay in the repository

After `npm ci`, `npm config get cache` prints `<repo>/.cache/npm`, `npm config get devdir` prints a
path under `.cache/`, and `git status` is clean.

### Documented commands work (fresh clone)

In a clean clone of the repository, run the commands of "Setup and run" and then every project check
in order. Each must succeed with no extra step.

### Checks detect violations

Add a temporary `src/bad.ts` containing `var x: any = 1; export { x };` (lint error), then
`export  const a  =1` (unformatted), then `export const a: number = 'x';` (type error). Respectively
`npm run lint`, `npm run format:check` and `npm run check` must exit non-zero. Delete the file after.

### Nothing left behind

After `npm run build` and all the project checks, `git status --porcelain` is empty.

### Other worktrees are not scanned

A copy of the project in `.worktrees/other/` with a lint error, an unformatted file, a type error and
a failing unit test must not make any check fail or show up in `git status`. Delete the copy after.
The ignore lists are also asserted by `src/project.test.ts`.

### Default database location

With `DATABASE_PATH` unset, `npm run db:migrate` creates `data/recipes.db`, and `git status` does
not list it.

## Project checks

All of them must pass before a change is integrated. Each exits non-zero on failure.

| Check            | Command                |
| ---------------- | ---------------------- |
| Lint (ESLint)    | `npm run lint`         |
| Formatting       | `npm run format:check` |
| Types            | `npm run check`        |
| Unit tests       | `npm run test:unit`    |
| End-to-end tests | `npm run test:e2e`     |

`npm run format` rewrites files with Prettier. The e2e tests build and start the production app on
port 4179 with a throw-away database (`data/e2e.db`), send HTTP requests and spawn `npm start`; they
need no browser.
