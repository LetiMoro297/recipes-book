# Recipes Book

A personal recipes book: a single-user web app (PWA) that runs on the owner's own
machine. No login: the server listens on loopback only unless told otherwise.
Product decisions and their reasons: [`docs/adr/`](docs/adr/).

## Stack

- Node 26 (`.nvmrc`), npm
- SvelteKit 3 + Svelte 5 + TypeScript, built with `adapter-node`
- SQLite (`better-sqlite3`) through Drizzle ORM, migrations with Drizzle Kit
- PWA: web app manifest, icons, stub service worker
- ESLint, Prettier, `svelte-check`, Vitest (unit), Playwright (e2e, Chromium and WebKit)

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
- Commits: Conventional Commits (see `AGENTS.md`).

## Setup and run

Nothing is written outside the repository: the npm cache, node-gyp headers and Playwright browsers
live in `.cache/` (git-ignored), configured by the committed `.npmrc` and the npm scripts.

```sh
nvm use                # Node 26, from .nvmrc
npm ci
npm run e2e:install    # Chromium and WebKit into .cache/playwright
npm run db:migrate     # creates data/recipes.db and applies the migrations
npm run build
npm start              # applies pending migrations, then serves http://localhost:3000
```

| Variable        | Default           | Meaning                                                              |
| --------------- | ----------------- | -------------------------------------------------------------------- |
| `DATABASE_PATH` | `data/recipes.db` | SQLite file (its directory is created if missing)                    |
| `HOST`          | `127.0.0.1`       | Interface to listen on. The app has no login: change it deliberately |
| `PORT`          | `3000`            | Port to listen on                                                    |

`npm run dev` starts the Vite dev server. `npm run db:generate` generates a migration after a
schema change in `src/lib/server/db/schema.ts`.

### Install as a PWA (manual step)

Open `http://localhost:3000` in Chromium (Chrome, Edge, ...) and use the install icon in the address
bar. Installing from the iPhone home screen needs HTTPS and is not supported yet.

### Manual check: default database location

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
port 4179 with a throw-away database (`data/e2e.db`) and need the browsers from
`npm run e2e:install`.
