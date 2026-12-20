# Manual steps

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
