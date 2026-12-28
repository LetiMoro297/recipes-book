# Ricettario collaborativo

## Description

A recipes book to share with friends and family: a web app (PWA) with an Italian interface that looks like a paper cookbook.
It runs on Cloudflare's free plan, published from `master`, with a staging site of invented data published from `develop` ([Publishing](docs/publishing.md)).
The whole site is closed: people sign in with Google, and only the owner and who has an invite can enter ([setup](docs/google-login.md)).
What each page does: `openspec/specs/`. Product decisions and their reasons: [`docs/adr/`](docs/adr/).

## Stack

- Node 26 (`.nvmrc`), npm
- SvelteKit 3 + Svelte 5 + TypeScript, built with `adapter-cloudflare` for Cloudflare Workers (`cloudflare.config.ts`)
- Cloudflare D1 (SQLite), emulated locally by `wrangler`, through Drizzle ORM, migrations with Drizzle Kit
- Published by GitHub Actions with Cloudflare's `cf` CLI
- PWA: web app manifest and icons
- ESLint, Prettier, `svelte-check`, Vitest (unit), Playwright (HTTP end-to-end tests and browser tests)

## Setup and run

```sh
nvm use                 # Node 26, from .nvmrc
npm ci                  # also installs the git hooks
cp .env.example .env    # then fill it in: docs/google-login.md
npm run dev            # applies the migrations, loads the content once, then serves http://localhost:3000
```

Nothing is written outside the repository: caches, and the settings and logs of Cloudflare's tools (telemetry off, `src/lib/server/db/tools-env.ts`), live in `.cache/`. If `~/.wrangler` exists, the commands stop with a message.

- **Git hooks**: `npm ci` sets them for all worktrees (`npm ci --ignore-scripts` does not); a new worktree needs `npm ci` too. `pre-commit` runs Prettier and ESLint on the staged files, `commit-msg` checks Conventional Commits; no type check, no tests. Never bypass them ([`AGENTS.md`](AGENTS.md)); [how to test them](docs/manual-steps.md#git-hooks).
- **Network**: `npm run dev` listens only on this computer, on port 3000, and fails if it is taken. **Open it to the network (`-- --host 0.0.0.0`) only on a network you trust**: `/cdn-cgi/` reads and changes the local database without a login.
- **Content**: loaded only into an empty database. To load it again, stop the server and delete `data/d1`: **everything in the local database is lost**, users and invites included.

| Variable        | Default                         | Meaning                                            |
| --------------- | ------------------------------- | -------------------------------------------------- |
| `D1_STATE_PATH` | `data/d1`                       | Folder of the local database (created if missing)  |
| `CONTENT_PATH`  | `tests/fixtures/content`        | [Content files](docs/content.md) of the first load |
| `PHOTOS_PATH`   | `tests/fixtures/content/photos` | Photos of the first load                           |

`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `OWNER_EMAIL` (the owner's Google account) come from the environment or `.env` (the environment wins); without all three nobody can sign in.

| Command                                                    | What it does                                          |
| ---------------------------------------------------------- | ----------------------------------------------------- |
| `npm run build && npm run data:update && npx vite preview` | Production build in the Workers runtime, same address |
| `npm run db:generate`                                      | Migration after a change of the schema                |
| `npm run db:migrate`                                       | Applies the migrations only                           |
| `npm run browsers:install`, then `npm run test:browser`    | [Browser tests](docs/conventions.md#project-checks)   |

## Documentation

- [Conventions and checks](docs/conventions.md): coding conventions, images, PR template, project checks and CI
- [Sign-in with Google](docs/google-login.md): the Google client and the access
- [Content](docs/content.md): the database, the YAML files, photos, adding, backup
- [Publishing](docs/publishing.md): publishing, staging, first backup, going back
- [Manual steps](docs/manual-steps.md): checks by hand in the browser and in the repository
