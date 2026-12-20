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
home also has the site name in the header, linking to the home. Every page except the home also has a back button at the bottom right: it goes back like the browser's Back, or to the home when there is no previous page, and it closes an open card first. The home shows the
embroidered title "Ricettario collaborativo" and the drawing of a recipe box in three PNG layers (box, closed
lid, open lid): a click opens the lid, zooms into the box and lands on the card index (nothing moves under
reduced motion; without JavaScript it is a plain link). The layers are in `src/lib/assets/home/`
(1200 × 900, transparent, compressed to an 8-bit palette) and the geometry they follow is in
`src/lib/home-box.ts`. To redraw: keep the uncompressed originals in a folder outside `src/`
(e.g. `.cache/home-box/original/`, git-ignored), follow the geometry (`lidTopY`, the dome's top, and `hingeY` also appear in the CSS of `src/routes/+page.svelte`), then run
`npm run home-box:compress -- <folder>` (add `--lossless` to keep every colour). It writes the three files
into `src/lib/assets/home/`; always compress from the originals, never twice.
The card index `/schedario` is a box of
index cards: a divider for every letter A–Z and, filed under its index letter, a tab for every recipe with its
title (index part in bold) coloured by diet. The divider tabs are spread from left (`A`) to right (`Z`) with equal steps. A tab opens the recipe's index card over the box at
`/schedario#<id>`: title, photo, ingredients, times, tools, difficulty, course, allergens and a link to the
recipe page. The card slides out of its tab and back into it (0.45 s, with the dimming); under
`prefers-reduced-motion`, or when the page arrives with a card open, it appears and disappears at once. The recipe page shows photo, course, diet (derived from the ingredients),
difficulty, times, source, allergens, ingredients (sorted by name, inside each group when there are groups) with a servings control that rescales the quantities,
a "🛒 Lista della spesa" button for a recipe with ingredient groups (a ruled-paper sheet with each ingredient
once, its quantities summed by unit at the chosen servings; different units are joined), tools, steps and notes; its back link "← Scheda ricetta" opens its card in the card index. The ingredient list `/ingredienti` shows every
ingredient in Italian alphabetical order, as links to their pages. The ingredient page shows photo, category,
diet, cost, season, origin, allergens and the recipes using it; its back link "← Ingredienti" opens the list. The colours and fonts are defined in `src/app.css`; the paths in `src/lib/urls.ts`;
the Italian texts of the codes (diet, cost, allergens, months, countries) in `src/lib/labels.ts`.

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
- Commits: Conventional Commits (see `AGENTS.md`), checked by the `commit-msg` hook (see [Setup and run](#setup-and-run)).
- Pull requests `develop` → `master` use the description template `.github/pull_request_template.md`, drafted with `/pr-description` after `git fetch origin`.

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
The hooks are never bypassed: `git commit --no-verify` is forbidden ([`AGENTS.md`](AGENTS.md)).

| Variable        | Default           | Meaning                                                              |
| --------------- | ----------------- | -------------------------------------------------------------------- |
| `DATABASE_PATH` | `data/recipes.db` | SQLite file (its directory is created if missing)                    |
| `HOST`          | `127.0.0.1`       | Interface to listen on. The app has no login: change it deliberately |
| `PORT`          | `3000`            | Port to listen on                                                    |
| `CONTENT_PATH`  | `content`         | Folder of the content files (see [Content](#content))                |
| `PHOTOS_PATH`   | `content/photos`  | Folder of the photos (see [Content](#content))                       |

`npm run site [browser]` shows the site of the current checkout: it applies the migrations, imports the
content (`npm run data:update`), builds, starts the server (same `HOST` and `PORT` as `npm start`) and,
once the server answers, opens the site in a browser. The browser is the optional argument, written
without `--`: `chrome` (default), `firefox`, `safari`, `edge` or `brave`. An unknown name or a browser
that is not installed gives a warning and the site opens in the system default browser. It needs macOS
(`open`); elsewhere it prints the address. Ctrl+C stops the server.

`npm run dev` applies the migrations and imports the content, then starts the Vite dev server. In both
(and in `npm start`) an import error is printed and the previous data is kept.

`npm run db:generate` generates a migration after a schema change in `src/lib/server/db/schema.ts`.

## Content

Recipes and ingredients are written by hand as YAML files in `content/`, committed in git. The files
are the source of truth: the database is rebuilt from them by the import and is never edited by hand
(see [ADR 0002](docs/adr/0002-content-as-yaml-files-in-git.md)). Texts are Italian, keys are English.

| Path                                                                                    | Content                               |
| --------------------------------------------------------------------------------------- | ------------------------------------- |
| `content/recipes/<id>.yaml`, `content/ingredients/<id>.yaml`                            | one recipe or ingredient per file     |
| `content/ingredient-categories.yaml`, `courses.yaml`, `tools.yaml`, `units.yaml`        | the lists; add entries to extend them |
| `content/templates/recipe.yaml`, `content/templates/ingredient.yaml`                    | commented templates, never imported   |
| `content/photos/recipes/<id>.<ext>`, `content/photos/ingredients/<id>.<ext>` (optional) | photo named after the id (see below)  |

- **Ids**: the file name without `.yaml` (`spaghetti-aglio-olio-peperoncino.yaml`) is the id; the `id` of
  a list entry is its `id` field. Only lowercase letters `a`-`z`, digits and hyphens.
- **Add an ingredient or a recipe**: copy the template to `content/ingredients/<id>.yaml` or
  `content/recipes/<id>.yaml` and fill it; its comments explain every field. Add the ingredients before
  the recipes that use them. To extend a list, add an entry to its file. A unit may have a `plural`
  (`spicchio` → `spicchi`), shown for quantities above 1; without it the `name` is always used.
- **Index title**: recipes are filed A–Z by their index key: the optional `index_title` (a part of the
  title, written exactly as in it) or else the title. The key must start with a letter (accents folded:
  `À` → `A`), numbers in words; otherwise the import reports an error.
- **Groups**: an ingredient line may have an optional `group` (free text, e.g. `Impasto`), and a step may
  be written as `group` + `text` instead of a plain text. All or none per list: when one line (or step)
  has a group, every one needs it. Line and step groups are independent (a recipe may group only its
  steps, with names such as `Cottura`), and a group may come back after another. The recipe page shows
  the group name where it changes; the page lists the ingredient lines alphabetically, inside each group when there are groups
  (the file keeps the order written); step numbering continues across groups.
- **Photos**: in git, in `content/photos/recipes/` and `content/photos/ingredients/` ([ADR 0004](docs/adr/0004-photos-in-git.md)).
  The photo of a recipe or ingredient is `<id>.<ext>`, with `<ext>` one of `jpg`, `jpeg`, `png`, `webp`. The
  import shrinks it and replaces the file with `<id>.webp`: longest side at most 1200 px, WebP quality 80, all
  metadata (GPS included) removed; a photo still over 400 KB (400 000 bytes) after that is an error. There is no
  `photo` field. Name, extension or place wrong: the import reports it. The app serves a photo at
  `/foto/ricette/<id>` or `/foto/ingredienti/<id>` (404 when there is none).
- **Import**: `npm run content:import` applies the pending migrations, checks every file and photo, shrinks the
  photos and replaces the content of the database. It prints `Content imported: N recipes and M ingredients.`, or
  every error as `<file>:<line>: <message>` on the standard error (exit code 1) and changes no file or database.
  `npm run data:update` (migrations, then import; import errors are printed and it still exits 0) runs
  before `npm start`, `npm run dev` and `npm run site`: if the import fails, the app starts anyway with
  the previous data. After editing files while the server runs, run `npm run content:import`.
  The site shows what the last import wrote, with no restart needed.

## Manual steps

Browser behaviour has no automated test until a future CI change adds browser tests.

### Look and layout

Run `npm run build && npm start` with some content imported and open `http://localhost:3000`.

- **Look**: cream background, warm brown text, serif headings, the site name in the header.
- **Colours**: in DevTools, `:root` computed styles, the six `--diet-*` colours: vegan reads as green,
  vegetarian as lighter green with warm yellow, none as red/orange, all told apart at a glance.
- **Header and 404**: on every page but the home the header link goes to `/`; `/no-such-page` shows "Pagina non trovata" in the same style.
- **Short and long pages**: open `/no-such-page` and an ingredient with few parts, then a recipe with many
  steps, at 360 and 1280 px: the short pages fill the viewport with no scrolling; the long one ends right
  after its content, with no large empty area below.
- **Back link**: on an ingredient page "← Ingredienti", on a recipe page "← Scheda ricetta", at 360 and
  1280 px: it sits at the top of the content column and reads as a link in the cookbook palette. The first
  opens `/ingredienti`; the second opens the card index with that recipe's card open. The home, the card
  index, the ingredient list and the 404 do not show it. The back button below is a different element.

### Menu

Run `npm run build && npm start` with some content imported.

- **Open and close with the mouse**: at 1280 px click ☰, then ✕; then ☰ and the dimmed page outside the
  drawer; then ☰ and "Ingredienti". Each ☰ click opens the drawer from the left with the page dimmed behind
  it; ✕ and the click outside close it; "Ingredienti" opens `/ingredienti` with the drawer closed. Open it
  there and click "Ingredienti" again: the drawer closes.
- **Keyboard and focus**: reach ☰ with Tab and press Enter: the drawer opens with the focus on ✕; Tab reaches
  "Ricette" then "Ingredienti"; one more Tab closes the drawer. Activate ☰ with Space and press Escape: the
  drawer closes and the focus is on ☰. The accessibility pane of DevTools shows ☰ as expanded only while the
  drawer is open.
- **Current entry looks different**: open the menu on `/schedario`, then on `/ingredienti`: the entry of the
  current page is bold with an accent bar, clearly told apart from the other one.
- **Slide and reduced motion**: at 1280 px open and close the menu: the drawer slides in and out from the left
  in about 200 ms and the dimming fades. Emulate "prefers-reduced-motion: reduce" in DevTools (Rendering) and
  repeat: it appears and disappears at once, with no movement.
- **JavaScript disabled**: disable JavaScript in DevTools and reload; click ☰, then ✕, then ☰ and "Ricette":
  the drawer opens and closes, and "Ricette" opens `/schedario`.
- **Card index**: on `/schedario` open and close the menu as on the other pages; open a card: the menu cannot
  be reached, and Escape closes the card as before.
- **Look**: at 1280 px the button and the drawer read as part of the paper cookbook, and the drawer is a
  narrow column at the left.
- **Button at the screen edge**: at 360, 1280 and 1920 px ☰ is at the left edge of the screen and the site name
  is centred, on a page with the name and on the home.

### Back button

Run `npm run build && npm start` with some content imported.

- **Look**: at 360 and 1280 px scroll a recipe with many steps: a rounded rectangle with a large drawn return
  arrow, in cream and brown, stays at the bottom right and hides no control.
- **Ways back**: through the site it goes back page by page, like the browser's Back; on a page opened
  directly in a new tab, and with JavaScript disabled, it goes to the home.
- **Card**: on `/schedario` it closes an open card first, whether opened from a tab or from the address; the
  next press goes back. It shows above the dimming, and Tab reaches it.

### Ingredient list

- **Look**: with many ingredients imported, open `/ingredienti` at 1280 px: the names are listed in the
  cookbook palette, as links in the content column.

### Ingredient page

Run `npm run build && npm start` with ingredients imported (some with a photo, some without, with
different diets, costs, months, origins and recipes) and open `/ingredienti/<id>`.

- **Square crop**: put a landscape and a portrait photo on two ingredients and open both at 360 and 1280 px:
  each photo fills a square, cropped. At 360 px the square is centred and as wide as the column; at 768 and
  1280 px in a window 800 px tall it is centred, 200 px high and 200 px wide; in a window 1400 px tall it is
  350 px high. A placeholder has the same size and place.
- **Accent colours**: open three ingredients, one per diet: the accent (badge, top rule) is green for vegan,
  lighter green and warm yellow for vegetarian, terracotta for none, told apart at a glance.
- **Dimming**: with cost `medium`, "€€" is clearly stronger than the third "€", which is dimmed but visible.
- **Strip highlighted**: an ingredient without months shows all 12 cells highlighted; one with months 6 to 8
  shows only three. The selected cells have their initials in the darker shade of the diet colour (`--accent-ink`), readable on the pale background, the others do not; without
  months all 12 initials are so.
- **Collapsed by default**: with recipes, only the summary is visible; a click opens the list, a second
  click closes it.
- **Look and layout**: at 1280 px the page has the cream background, warm brown text and serif heading.
  Without photo the placeholder shows in the same square.

### Recipe page

Run `npm run build && npm start` with recipes imported (some with a photo, some without, with different
diets, difficulties and units) and open `/ricette/<id>`.

- **Landscape crop**: put a landscape and a portrait photo on two recipes and open both at 360 and 1280 px:
  each photo fills a 4:3 landscape frame, cropped. At 360 px the frame is centred and as wide as the column;
  at 768 and 1280 px in a window 800 px tall it is centred, 200 px high and about 267 px wide; in a window
  1400 px tall it is 350 px high. A placeholder has the same size and place.
- **Accent colours**: open three recipes, one per diet: the accent (badge, top rule) is green for vegan,
  lighter green and warm yellow for vegetarian, terracotta for none, told apart at a glance.
- **Dimming**: with difficulty 2, the first two hats are clearly stronger than the other three, which are
  dimmed but visible.
- **Controls**: with a recipe for 4 servings, click "+", then "−" twice, type 3 and press Enter, empty the
  field and leave it, type 0 and press Enter, type 150 and leave the field. The field reads 5, 4, 3 and the
  quantities follow each value live; after the empty field, `0` and `150` it returns to 3. "−" is disabled
  at 1 and "+" at 99. Letters typed or pasted are dropped.
- **Without JavaScript**: disable JavaScript in DevTools and reload: the page shows the recipe's own servings
  and quantities, complete and readable.
- **Look and layout**: at 1280 px the page has the cream background, warm brown text and serif heading, and
  the ingredients and the servings control are readable and usable. Without photo the placeholder shows in
  the same frame.
- **Groups**: give a recipe ingredient groups and the step groups A, A, B, A, and open it at 360 and 1280
  px: the ingredient subheadings and the bold step group names stand out from the lines and steps, the
  steps read 1–4 with "A" shown twice, and each number stays aligned with its text.
- **Shopping list**: with a recipe that has ingredient groups, open the sheet, close it with ✕, open it again and
  close it with Esc, open it again and close it with a click outside it, and open it once more after changing the
  servings: it closes each time and the last time shows the amounts at the new servings. At 360 and 1280 px, with
  a short and a long list: ruled lines with the text sitting on them, a column of round holes at the left edge
  through which the page behind shows, a ragged right edge, and a long list scrolls inside the sheet.

### Home

Run `npm run build && npm start` and open `http://localhost:3000`.

- **Embroidered look**: at 1280 px the title reads "Ricettario collaborativo" embroidered in pastel thread
  with visible stitches, vintage, readable at a glance.
- **Size and look**: at 1280 px the box is about 24rem wide, centred under the title, and shows a painted
  wooden chest (box and closed lid; the open lid is not visible); nothing moves while the page is idle or the
  pointer hovers it.
- **Final drawings fit the geometry**: open the three files in `src/lib/assets/home/` on a coloured
  background: the box shows the body with its opening, the closed lid covers the opening and is hinged on the
  hinge line (its dome may rise above it, its top edge at y 140, inside the margin), the open lid sits between y 45 and the hinge line; all inside the 45 px margin, on a
  transparent background, with no visible banding or noise.
- **Hover**: move the pointer onto the box and away: the whole image, lid and box, gets slightly darker while
  the pointer is on it and returns to its look at rest afterwards.
- **Keyboard**: press Tab until the box has a visible focus indicator, then Enter: it opens as a click does.
- **Without JavaScript**: disable JavaScript in DevTools, reload the home and click the box: `/schedario` opens.
- **Open and land**: click the box: the lid turns on its back hinge: the front edge rises and goes back, the top
  of the dome never moves down, the open lid already rises from the back edge of the box while the closed lid
  withdraws, and there is never a moment without a lid (one motion of about 0.5 s);
  then the view zooms into the opening (the cards of `box.png` fill the screen, blurred) while the top view
  fades in (about 1.2 s in all) as a plain wood-coloured frame with a plain cream inside, then `/schedario`
  shows with no animation of its own and no change of colour. Repeat in a phone-sized viewport: the zoom stays smooth.
- **Second click**: click the box again while it opens: the animation goes on unchanged, and a single Back
  returns to the home.
- **Back to the home**: after landing on `/schedario`, press Back: the home shows with the title and the box
  closed and at rest.
- **Modified click**: click the box with Cmd (macOS) or Ctrl (other systems), or with the middle button:
  `/schedario` opens in a new tab and the box on the home does not move.
- **Reduced motion**: in DevTools > Rendering, emulate `prefers-reduced-motion: reduce` and click the box:
  `/schedario` opens at once, with no movement on the home.

### Card index

Run `npm run build && npm start` with recipes imported under several letters (some with an `index_title`),
with the three diets, one with a photo and one with many ingredients, and open `/schedario`.

- **Open, Back, Forward**: at 1280 px click a tab in the middle of the viewport: the card rises from its tab
  and grows to its place over the box while the dimming fades in; the address is `/schedario#<id>`. Press
  Back: the card shrinks back into its tab while the dimming fades out, the address is `/schedario` and the
  box has not moved. Press Forward: the card slides out of its tab again.
- **Click outside and Escape**: open a card from a tab; click inside it: it stays open. Click outside it: it
  slides back into its tab and the address is `/schedario`. Open another card from a tab and press Escape:
  it closes the same way. Press Back: the browser leaves the card index, no card reopens.
- **Turned round**: click a tab and press Escape while the card is still sliding out: it goes back into its
  tab from where it was, with no jump.
- **Direct address**: open `/schedario#<id>` of a recipe filed under `Z` in a new tab, and also click "←
  Scheda ricetta" on a recipe page: the card shows at rest at once, with no movement. Click outside it: it
  slides back towards its tab (leaving the viewport), the address is `/schedario`, and Back leaves the card
  index.
- **Leaving the page**: open a card from a tab and click its "Vai alla ricetta": the recipe page shows at
  once, with no movement of the card.
- **Reduced motion**: emulate `prefers-reduced-motion: reduce` (DevTools, Rendering), click a tab, then press
  Escape: the card and the dimming appear at once at rest and disappear at once, with no movement or fade.
- **Unknown id**: open `/schedario#nope`: the box shows with no card open.
- **Paper, colours and tape**: at 1280 px open a card of each diet: each reads as a paper index card with a
  border and faint ruled lines, its background green for vegan, warm yellow for vegetarian, terracotta for the
  others, told apart at a glance. The photo is medium-small and looks taped on with sticky tape.
- **Box and scroll**: at 1280 px the page reads as a box of index cards seen from above, in a plain
  wood-coloured frame with a plain cream inside (no lines or pattern), the dividers `A` to
  `Z` from top to bottom, each recipe's tab after its letter with the index part in bold, coloured by diet
  like its card. The mouse wheel scrolls the page normally, with no effect and no animation.
- **Phone**: at 360 px click a tab, then outside the card, for a short recipe and for the recipe with many
  ingredients: the card slides out of its tab and back in, and the tall card scrolls inside once at rest.
- **Tabs spread across the divider**: at 360 and 1280 px the tab of `A` touches the left end of its divider's
  line and the tab of `Z` its right end; the tabs in between step evenly from left to right, and no tab leaves
  the divider or makes the page scroll sideways.
- **Follows the width**: at 1280 px open `/schedario`, then narrow the window to 360 px and widen it again: `A`
  stays at the left end and `Z` at the right end of their dividers, with equal steps between, and no reload is needed.

### Photos

Put `content/photos/recipes/<id>.jpg` for an existing recipe, run `npm run content:import` (the file becomes
`<id>.webp`) and open `/foto/ricette/<id>`: the picture is shown. A recipe without photo gives 404.

### Site command

Run `npm run site`: the content is imported, the site is built, and Chrome opens `http://localhost:3000`
only after the server answers. Stop it with Ctrl+C: the server stops too. Run `npm run site firefox`:
Firefox opens it. Run `npm run site nonsense`: a warning lists the known browsers and the system default
browser opens the site.

Check out a branch that adds a migration and run `npm run dev` (no `npm run db:migrate` before):
`/schedario` answers 200, not 500.

### Service worker (production build)

Run `npm run build && npm start`, open `http://localhost:3000` in Chromium and open DevTools >
Application > Service Workers. The worker `/service-worker.js` must be activated; reload the page: it
must control the page and the page content must be unchanged.

### Install as a PWA

On the same page, the install icon appears in the address bar of Chromium (Chrome, Edge, ...).
Installing opens the app in its own window. The install prompt and the installed app show the chest icon
(not a white disc on green). Installing from the iPhone home screen needs HTTPS and is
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

### E2E port

- **Busy former port**: in another terminal run `node -e "require('net').createServer().listen(4179)"`, then
  `npm run test:e2e -- e2e/home.spec.ts`: it passes. Stop the listener afterwards.
- **Two runs at the same time**: in two worktrees, start `npm run test:e2e -- e2e/home.spec.ts` at once: both pass.

### Nothing left behind

After `npm run build` and all the project checks, `git status --porcelain` is empty.

### Other worktrees are not scanned

A copy of the project in `.worktrees/other/` with a lint error, an unformatted file, a type error and
a failing unit test must not make any check fail or show up in `git status`. Delete the copy after.
The ignore lists are also asserted by `src/project.test.ts`.

### Writing content from the templates

Copy `content/templates/ingredient.yaml` to `content/ingredients/pomodoro.yaml` and
`content/templates/recipe.yaml` to `content/recipes/pasta.yaml`, change `ingrediente-esempio` to
`pomodoro` in the recipe and fill them following only the comments. Add `pomodoro.jpg` and `pasta.jpg`
to `content/photos/ingredients/` and `content/photos/recipes/`. `npm run content:import` must succeed, the
database must hold both with their photos (`pomodoro.webp` and `pasta.webp`), and `git status` must list
only the two YAML files and the two WebP photos. Delete the test files afterwards.

### Default database location

With `DATABASE_PATH` unset, `npm run db:migrate` creates `data/recipes.db`, and `git status` does
not list it.

### Git hooks

Make every test commit in a throw-away clone, never on a real branch and never changing the shared
`.git/config`: `git clone . "$TMPDIR/hooks-check"`, then `npm ci` there (it sets the clone's own
`core.hooksPath`). Delete the clone and the worktree afterwards (`rm -rf "$TMPDIR/hooks-check" "$TMPDIR/hooks-check-wt"`).

- **Formatting**: stage `src/x.ts` containing `export  const a  =1;` and commit: the commit succeeds and the
  committed file reads `export const a = 1;`.
- **Lint**: stage `src/x.ts` containing `var x: any = 1; export { x };`: the commit is refused and no commit is created.
- **Staged only**: leave a file with a lint error unstaged, stage and commit another file: the commit succeeds and
  the unstaged file is untouched.
- **Ignored files**: stage a file under `docs/` or `content/` and a `.md` file: the commit succeeds.
- **Messages**: `git commit -m "added some hooks"` is refused; `git commit -m "feat: x"` and a merge made with
  `git merge --no-ff <branch>` are accepted.
- **Fresh worktree**: in the clone, run `git worktree add ../hooks-check-wt` (inside `$TMPDIR`), and before
  `npm ci` there a commit of a staged file is refused with a message to run `npm ci`.
- `git stash list` (in the clone) is the same before and after a successful and after a refused commit.

### CI (first PR to `master`)

On the first PR to `master`, the run shows the jobs `checks`, `openspec`, `commitlint` and `audit`. The
`checks` log has no browser download. An `npm audit` finding appears as a warning annotation, not as a failure.

## Project checks

CI (`.github/workflows/ci.yml`) runs on every PR to `master`. It runs all the checks below, plus
`npx openspec validate --all --strict` and commitlint on the PR commits (same rules as the `commit-msg`
hook). A failure of any of them fails the PR. It also runs `npm audit`, which only warns. The checks agents
run locally: [`AGENTS.md`](AGENTS.md), "Checks". Each exits non-zero on failure.

| Check            | Command                |
| ---------------- | ---------------------- |
| Lint (ESLint)    | `npm run lint`         |
| Formatting       | `npm run format:check` |
| Types            | `npm run check`        |
| Unit tests       | `npm run test:unit`    |
| End-to-end tests | `npm run test:e2e`     |

`npm run format` rewrites files with Prettier. The e2e tests build and start the production app on a
free port, picked at every run, with a throw-away database (`data/e2e.db`), send HTTP requests and spawn
`npm start`; they need no browser.

Dependabot: the human enables the alerts in the repository's GitHub settings (Settings → Code security →
Dependabot alerts). There is no `.github/dependabot.yml` and no update PRs.
