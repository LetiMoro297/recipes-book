# Ricettario collaborativo

## Description

A personal recipes book: a single-user web app (PWA) that runs on the owner's own
machine. No login: the server listens on loopback only unless told otherwise.
Product decisions and their reasons: [`docs/adr/`](docs/adr/).

The app icons show the chest. It is drawn in `scripts/app-icon.svg`; `npm run icons:render` rewrites the three
PNG files in `static/icons/` from it. The maskable chest must stay inside the central circle of 80% of the side.

The interface is in Italian and looks like a paper cookbook ([ADR 0003](docs/adr/0003-paper-cookbook-look-and-diet-colours.md)).
Every page has a header with, at its left, a ☰ button opening a side menu with "Ricette" (`/schedario`)
and "Ingredienti" (`/ingredienti`); the menu works without JavaScript (HTML popover). Every page except the
home also has the site name in the header, linking to the home, and a back button at the bottom right: it always goes up one level, whatever the history (a recipe to the card index, an ingredient to the ingredient list, an "Aggiungi" step to `/aggiungi`, everything else to the home), and it is faded and does nothing while a card is open. The home shows the
embroidered title "Ricettario collaborativo" and the drawing of a recipe box in three PNG layers (box, closed
lid, open lid): a click opens the lid, zooms into the box and lands on the card index (nothing moves under
reduced motion; without JavaScript it is a plain link). At its bottom left a "+ Aggiungi" button, a plain link, opens
`/aggiungi`. The layers are in `src/lib/assets/home/`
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
difficulty, times, source, allergens, ingredients (sorted by name, inside each group when there are groups) with a servings control that rescales the quantities,
a "🛒 Lista della spesa" button for a recipe with ingredient groups (a ruled-paper sheet with each ingredient
once, its quantities summed by unit at the chosen servings; different units are joined), tools, steps and notes. The ingredient list `/ingredienti` shows every
ingredient in Italian alphabetical order, as links to their pages. The ingredient page shows photo, category,
diet, cost, season, origin, allergens and the recipes using it. `/aggiungi` asks whether to add a recipe or an ingredient
and opens a guided flow, one question per screen at `/aggiungi/<ricetta|ingrediente>/<screen>`, ending in a
summary (`riepilogo`). A recipe's ingredients and steps are lists: a groups question, then a list screen
where entries are added, edited, removed and reordered, each entry written one field per screen at
`/aggiungi/ricetta/<ingredients|steps>/<number>/<field>`. A recipe's ingredients that do not exist yet are
described one field at a time on a screen after the steps. The summary saves the ingredient or the recipe,
with an optional photo for each new item, and redirects to the new page (see [Content](docs/content.md)). The colours and fonts are defined in `src/app.css`; the paths in `src/lib/urls.ts`;
the Italian texts of the codes (diet, cost, allergens, months, countries) in `src/lib/labels.ts`.

## Stack

- Node 26 (`.nvmrc`), npm
- SvelteKit 3 + Svelte 5 + TypeScript, built with `adapter-node`
- SQLite (`better-sqlite3`) through Drizzle ORM, migrations with Drizzle Kit
- PWA: web app manifest, icons, stub service worker
- ESLint, Prettier, `svelte-check`, Vitest (unit), Playwright (e2e, used only as an HTTP-level test runner: no browser is installed or launched)

## Setup and run

Nothing is written outside the repository: the npm cache and node-gyp headers live in `.cache/` (git-ignored), configured by the committed `.npmrc`.

```sh
nvm use                # Node 26, from .nvmrc
npm ci
npm run db:migrate     # creates data/recipes.db and applies the migrations
npm run build
npm start              # applies pending migrations, imports the content, then serves http://localhost:3000
```

`npm ci` runs `node-gyp rebuild` for `better-sqlite3` (npm does it because the package has a
`binding.gyp`), which needs the Xcode command line tools and downloads the Node headers from
nodejs.org into `node_modules/better-sqlite3/.cache/node-gyp`: inside the repository. The package also
ships prebuilt binaries: `npm ci --ignore-scripts` skips the compilation and uses them.

`npm ci` also installs the git hooks: its `prepare` script sets `core.hooksPath` to `.githooks` in the
repository's `.git/config`, shared by all its worktrees. `npm ci --ignore-scripts` does not install
them. A new worktree needs `npm ci` too: until then its commits are refused with a message to run it.
The `pre-commit` hook runs Prettier and ESLint on the staged files (lint-staged); the `commit-msg` hook
checks the message against Conventional Commits (commitlint). Neither runs the type check or the tests.
The hooks are never bypassed: `git commit --no-verify` is forbidden ([`AGENTS.md`](AGENTS.md)). Their manual test steps are in [`docs/manual-steps.md`](docs/manual-steps.md#git-hooks).

| Variable            | Default                   | Meaning                                                                                                                                                               |
| ------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_PATH`     | `data/recipes.db`         | SQLite file (its directory is created if missing)                                                                                                                     |
| `HOST`              | `127.0.0.1`               | Interface to listen on. The app has no login: change it deliberately                                                                                                  |
| `PORT`              | `3000`                    | Port to listen on                                                                                                                                                     |
| `ORIGIN`            | `http://localhost:<PORT>` | The address the site is opened at; a form post from another address (e.g. `127.0.0.1`) is refused. Set it when the site is opened elsewhere, e.g. when `HOST` changes |
| `BODY_SIZE_LIMIT`   | `100M`                    | Largest request the server accepts, photos of the add wizard included (`K`, `M`, `G`); `npm run dev` has no limit                                                     |
| `CONTENT_PATH`      | `content`                 | Folder of the content files (see [Content](docs/content.md))                                                                                                          |
| `PHOTOS_PATH`       | `content/photos`          | Folder of the shrunk photos (see [Content](docs/content.md))                                                                                                          |
| `PHOTOS_INBOX_PATH` | `data/photos`             | Folder where the photos are dropped, shrunk by the import (see [Content](docs/content.md))                                                                            |

`npm run site [browser]` shows the site of the current checkout: it applies the migrations, imports the
content (`npm run data:update`), builds, starts the server (same `HOST`, `PORT`, `ORIGIN` and `BODY_SIZE_LIMIT` as `npm start`) and,
once the server answers, opens the site in a browser. The browser is the optional argument, written
without `--`: `chrome` (default), `firefox`, `safari`, `edge` or `brave`. An unknown name or a browser
that is not installed gives a warning and the site opens in the system default browser. It needs macOS
(`open`); elsewhere it prints the address. Ctrl+C stops the server.

`npm run dev` applies the migrations and imports the content, then starts the Vite dev server. In both
(and in `npm start`) an import error is printed and the previous data is kept.

`npm run content:add` adds a recipe or an ingredient from the terminal: it asks the questions, checks the
addition and, after a confirmation, writes its YAML files in `CONTENT_PATH` and imports them. Ctrl+D or
Ctrl+C stops it with nothing written. It uses the variables of the table above and writes no photo: drop
it in `PHOTOS_INBOX_PATH/recipes/` or `PHOTOS_INBOX_PATH/ingredients/` as `<id>.<ext>`, then run
`npm run content:import`. It commits nothing: the files are committed by hand.

`npm run db:generate` generates a migration after a schema change in `src/lib/server/db/schema.ts`.

## Documentation

- [Conventions and checks](docs/conventions.md): coding conventions, PR template, project checks and CI
- [Content](docs/content.md): recipes and ingredients as YAML files, photos, import
- [Manual steps](docs/manual-steps.md): what to check by hand in the browser and in the repository
