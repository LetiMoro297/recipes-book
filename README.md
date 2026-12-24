# Ricettario collaborativo

## Description

A recipes book: a web app (PWA) built for Cloudflare Workers, to be shared with friends and family. It is
published from `master` on Cloudflare's free plan ([Publishing online](docs/manual-steps.md#publishing-online)),
with a [staging site](docs/manual-steps.md#staging-site) of invented data published from `develop`;
on your own machine it runs in the local Workers runtime, with no Cloudflare account. The whole site is
closed: people sign in with their Google account, and only the owner and who has an invite can enter ([ADR 0006](docs/adr/0006-access-by-invitation-with-google-accounts.md)). Setting it up: [`docs/google-login.md`](docs/google-login.md).
Product decisions and their reasons: [`docs/adr/`](docs/adr/).

The app icons show the chest. It is drawn in `scripts/app-icon.svg`; `npm run icons:render` rewrites the three
PNG files in `static/icons/` from it. The maskable chest must stay inside the central circle of 80% of the side.

The interface is in Italian and looks like a paper cookbook ([ADR 0003](docs/adr/0003-paper-cookbook-look-and-diet-colours.md)).
Every page has a header; for who is signed in it has, at its left, a ☰ button opening a side menu with "Ricette" (`/schedario`)
and "Ingredienti" (`/ingredienti`), for the owner "Gestione utenti" (`/utenti`), and a button "Esci"; the menu works without JavaScript (HTML popover).
A visitor has no menu and sees only two pages: the sign-in `/accesso` and the invite `/invito/<token>`. On
`/utenti` the owner makes invite links (one person, 7 days), sees the open ones and revokes them; there the owner
also sees the users, changes their level (read; read and add; read, add and edit: new users get "read and add", and
editing does not exist yet), blocks and unblocks them. Sign-ins, level changes, blocks, unblocks and added recipes are logged in the
`activity` table of the database, which the site never shows. Every page except the
home also has the site name in the header, linking to the home, and a back button at the bottom right: it always goes up one level, whatever the history (a recipe to the card index, an ingredient to the ingredient list, an "Aggiungi" step to `/aggiungi`, everything else to the home), and it is faded and does nothing while a card is open. The home shows the
embroidered title "Ricettario collaborativo" and the drawing of a recipe box in three PNG layers (box, closed
lid, open lid): a click opens the lid, zooms into the box and lands on the card index (nothing moves under
reduced motion; without JavaScript it is a plain link). At its bottom left a "+ Aggiungi" button, a plain link, opens
`/aggiungi` (both only for who can add). The layers are in `src/lib/assets/home/`
(1200 × 900, transparent, compressed to an 8-bit palette) and the geometry they follow is in
`src/lib/home-box.ts`. To redraw: keep the uncompressed originals in a folder outside `src/`
(e.g. `.cache/home-box/original/`, git-ignored), follow the geometry, then run
`npm run home-box:compress -- <folder>` (add `--lossless` to keep every colour). It writes the three files
into `src/lib/assets/home/`; always compress from the originals, never twice.
The card index `/schedario` is a box of
index cards: a divider for every letter A–Z and, filed under its index letter, a tab for every recipe with its
title (index part in bold) coloured by diet. The divider tabs are spread from left (`A`) to right (`Z`) with equal steps. A tab opens the recipe's index card over the box at
`/schedario#<id>`: title, photo, ingredients, times, tools, difficulty, course, allergens and a link to the
recipe page. Where there is room on the right of this card, or of the recipe page, a click on an ingredient name opens an ingredient card beside it (photo, category, diet, cost, allergens, link to the ingredient page). The recipe card slides out of its tab and back into it (0.45 s, with the dimming); under
`prefers-reduced-motion`, or when the page arrives with a card open, it appears and disappears at once. The recipe page shows photo, course, diet (derived from the ingredients),
difficulty, times, inventor ("Ideatore"), link to the original page, author (who added it), allergens, ingredients (sorted by name, inside each group when there are groups) with a servings control that rescales the quantities,
a "🛒 Lista della spesa" button for a recipe with ingredient groups (a ruled-paper sheet with each ingredient
once, its quantities summed by unit at the chosen servings; different units are joined), tools, steps and notes. The ingredient list `/ingredienti` shows every
ingredient in Italian alphabetical order, as links to their pages. The ingredient page shows photo, category,
diet, cost, season, origin, allergens and the recipes using it. `/aggiungi` asks whether to add a recipe or an ingredient
and opens a guided flow, one question per screen at `/aggiungi/<ricetta|ingrediente>/<screen>`, ending in a
summary (`riepilogo`). A recipe's ingredients and steps are lists: a groups question, then a list screen
where entries are added, edited, removed and reordered, each entry written one field per screen at
`/aggiungi/ricetta/<ingredients|steps>/<number>/<field>`. A recipe's ingredients that do not exist yet are
described one field at a time on a screen after the steps. The summary takes the photos, saves everything in the
database and opens the new page; a refused save says what to correct and keeps the answers (see [Content](docs/content.md)). The colours and fonts are defined in `src/app.css`; the paths in `src/lib/urls.ts`;
the Italian texts of the codes (diet, cost, allergens, months, countries) in `src/lib/labels.ts`.

## Stack

- Node 26 (`.nvmrc`), npm
- SvelteKit 3 + Svelte 5 + TypeScript, built with `adapter-cloudflare` for Cloudflare Workers (`cloudflare.config.ts`)
- Cloudflare D1 (SQLite), emulated locally by `wrangler`, through Drizzle ORM, migrations with Drizzle Kit
- Published by GitHub Actions with Cloudflare's `cf` CLI
- PWA: web app manifest, icons, stub service worker
- ESLint, Prettier, `svelte-check`, Vitest (unit), Playwright (HTTP end-to-end tests with no browser; browser tests in Chromium and WebKit)

## Setup and run

Nothing is written outside the repository: the npm cache and node-gyp headers live in `.cache/` (git-ignored), configured by the committed `.npmrc`.
The settings, logs and temporary files of Cloudflare's tools live there too, with telemetry off, set by
`src/lib/server/db/tools-env.ts`. These tools prefer the folder `~/.wrangler` when it exists: the commands
then stop with a message, without starting them.

```sh
nvm use                # Node 26, from .nvmrc
npm ci
cp .env.example .env    # then fill it in: docs/google-login.md
npm run dev            # applies the migrations, loads the content once, then serves http://localhost:3000
```

`npm ci` compiles nothing. It also installs the git hooks: its `prepare` script sets `core.hooksPath` to `.githooks` in the
repository's `.git/config`, shared by all its worktrees. `npm ci --ignore-scripts` does not install
them. A new worktree needs `npm ci` too: until then its commits are refused with a message to run it.
The `pre-commit` hook runs Prettier and ESLint on the staged files (lint-staged); the `commit-msg` hook
checks the message against Conventional Commits (commitlint). Neither runs the type check or the tests.
The hooks are never bypassed: `git commit --no-verify` is forbidden ([`AGENTS.md`](AGENTS.md)). Their manual test steps are in [`docs/manual-steps.md`](docs/manual-steps.md#git-hooks).

| Variable        | Default                         | Meaning                                                                        |
| --------------- | ------------------------------- | ------------------------------------------------------------------------------ |
| `D1_STATE_PATH` | `data/d1`                       | Folder of the local D1 database (created if missing, git-ignored)              |
| `CONTENT_PATH`  | `tests/fixtures/content`        | Folder of the content files of the first load (see [Content](docs/content.md)) |
| `PHOTOS_PATH`   | `tests/fixtures/content/photos` | Folder of the photos of the first load (see [Content](docs/content.md))        |

The access is configured by three more variables, read from the environment or from the git-ignored `.env` (the
environment wins): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `OWNER_EMAIL`, the Google account of the
owner. Without all three the site starts and nobody can sign in.

`npm run dev` listens only on this computer, on port 3000, the address registered with Google; if the port
is taken, it fails. **Open it to the network (`npm run dev -- --host 0.0.0.0`) only on a network you trust.** The
local server also answers under
`/cdn-cgi/` with Cloudflare's local explorer, which reads and changes the local database without a login.

The content, by default the invented data of `tests/fixtures/content/`, is loaded only into an empty database: after that the files are not read again. To start again
from the files, stop the server and delete the folder `data/d1`: **everything in the local database is lost**, users
and invites included.
A database loaded before photos were stored in it has none (they answer 404): load it again the same way.

`npm run dev` first updates the data (`npm run data:update`: the pending migrations, then the content into an
empty database), then starts the Vite dev server. An error in the content is printed and the site starts without
the content.

To try the production build in the Workers runtime: `npm run build && npm run data:update && npx vite preview`
(same address, one at a time for each checkout).

`npm run db:migrate` only applies the migrations.

`npm run browsers:install` downloads the browsers of the browser tests into `.cache/`; nothing else downloads them.
`npm run test:browser` runs those tests, as CI does: see [Conventions](docs/conventions.md#project-checks).

The content of the online database is copied every week to the branch `backup`: see
[Backup](docs/content.md#backup).

`npm run db:generate` generates a migration after a schema change in `src/lib/server/db/schema.ts`.

## Documentation

- [Conventions and checks](docs/conventions.md): coding conventions, PR template, project checks and CI
- [Sign-in with Google](docs/google-login.md): how to create the Google client and configure the access
- [Content](docs/content.md): the database, the YAML files of the first load, photos, adding, backup
- [Manual steps](docs/manual-steps.md): what to check by hand in the browser and in the repository, and how to publish the site
