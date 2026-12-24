# Manual steps

Browser behaviour has no automated test until a future CI change adds browser tests. The site is closed: sign in first ([`google-login.md`](google-login.md)).

## Look and layout

Run `npm run build && npm run data:update && npx vite preview` with the synthetic data loaded and open `http://localhost:3000`, at 360 and 1280 px.

- **Look**: cream background, warm brown text, serif headings and the site name in the header, on every page.
- **Colours**: in DevTools, the six `--diet-*` colours in `:root` read as the diets: vegan green, vegetarian lighter green with warm yellow, none red/orange, told apart at a glance.
- **Accent colours**: an ingredient page, a recipe page and each card of the card index take the accent of their diet (badge, top rule, card background): green, lighter green with warm yellow, terracotta.
- **Dimming**: the stronger "€" of an ingredient's cost and the first hats of a recipe's difficulty stand out; the others are dimmed but visible.
- **Photo frames**: photos fill a square on ingredient pages and a 4:3 frame on recipe pages, cropped; the frame grows with the window height; a placeholder has the same size and place.
- **Short and long pages**: a short page (`/no-such-page`, an ingredient with few parts) fills the viewport with no scrolling; a long recipe ends right after its content.
- **404 and header**: on every page but the home the header link goes to `/`; `/no-such-page` shows "Pagina non trovata" in the same style.

## Access

Configure the Google client first ([`google-login.md`](google-login.md)), then run `npm run build && npm run data:update && npx vite preview` and open `http://localhost:3000`.

- **Owner and guest**: "Accedi con Google" with the owner's account opens the home, and the menu has "Gestione utenti". Make an invite there, open its link in a private window and sign in with another Google account: it sees the recipes, and its menu has no "Gestione utenti".
- **Look**: at 360 and 1280 px `/accesso`, an invite page and `/utenti` (with a new link, a long name and an error) read as part of the paper cookbook and nothing overflows; the link can be copied whole.
- **Users list**: at 360 and 1280 px `/utenti`, with a user who has a long name and email (and is blocked), overflows nowhere and the rows are easy to tell apart.

## Menu

Run `npm run build && npm run data:update && npx vite preview` with some content imported.

- **Mouse**: ☰ opens the drawer from the left over the dimmed page; ✕ and a click outside close it; "Ingredienti" opens `/ingredienti`, and clicking it again there closes the drawer.
- **Keyboard and focus**: Tab reaches ☰; Enter or Space opens the drawer with the focus on ✕; Tab moves through the links and "Esci" and past them closes it; Escape closes it and returns the focus to ☰. The DevTools accessibility pane shows ☰ expanded only while the drawer is open.
- **Current entry**: on `/schedario` and `/ingredienti` the entry of the current page is bold with an accent bar, clearly told apart from the other.
- **Esci**: it reads as part of the menu and is told apart from the page links; it leads to `/accesso`.
- **Slide and reduced motion**: the drawer slides in and out from the left, and the dimming fades. With `prefers-reduced-motion: reduce` (DevTools, Rendering) it appears and disappears at once.
- **JavaScript disabled**: ☰ and ✕ still open and close the drawer, and "Ricette" opens `/schedario`.
- **Card index**: the menu works as on the other pages; with a card open it cannot be reached, and Escape closes the card.
- **Look and edge**: at 360, 1280 and 1920 px ☰ sits at the left edge of the screen and the site name stays centred without overlapping it. At 1280 px the button and the drawer read as part of the paper cookbook.

## Aggiungi

Run `npm run build && npm run data:update && npx vite preview` with some content imported.

- **Home button**: on the home, "+ Aggiungi" shows the choice page.
- **Button look**: on the home at 360 and 1280 px "+ Aggiungi" sits at the bottom left of the screen, reads as part of the paper cookbook and covers neither the title nor the box; check a short window too (a phone in landscape).
- **Button by keyboard and without JavaScript**: Tab reaches the button after the box, with a visible outline, and Enter opens `/aggiungi`; with JavaScript disabled too.
- **Button under the zoom**: click the box: during the zoom the button disappears under the box and the open box seen from above; after `/schedario` has shown, Back: the button is at the bottom left again.
- **Back and forward**: answer three screens of a recipe, press "Precedente" twice and "Avanti" twice: each screen shows the answer given; the browser's Back moves between the same screens.
- **Typing**: type `abc` in "Per quante persone?": the error appears while typing; "Avanti" stays on the screen with the focus in the input; correcting to `4` clears the error and "Avanti" goes on.
- **Reload and closed tab**: answer three screens of a recipe and reload: the answers are still there. Close the tab and open `/aggiungi`: it offers "Riprendi la ricetta iniziata" (to the first unanswered screen) and "Ricomincia" (empty draft, first screen).
- **Screen out of order**: with an empty draft, type `/aggiungi/ricetta/servings` in the address bar: the page ends on `/aggiungi/ricetta/title` and Back does not return to the typed address.
- **Saving**: complete a recipe with a new ingredient and press "Salva la ricetta": its page opens, and `/aggiungi` offers "Una ricetta" and no "Riprendi".
- **Groups question**: on "Vuoi dividere gli ingredienti in gruppi?" "Avanti" with no answer shows "Scegli una risposta."; "No" leads to the list with no group asked; going back and choosing "Sì" marks every line "Da completare: Gruppo?" and "Avanti" on the list shows "Completa le voci segnate." until each has its group; choosing "No" again removes the groups.
- **A line and a step**: "Aggiungi un ingrediente", answer each field ("Unità di misura?" appears only after a quantity) and return to the list showing the line; the same for a step. Inside an entry "Precedente" and "Avanti" and the browser's Back show each answer given; "Precedente" on the first field returns to the list.
- **Edit, remove, move**: "Modifica" opens the entry's first field with its answers; "Togli" asks "Sì, togli" / "Annulla" (cancel once, confirm once); "Su" and "Giù" move entries, disabled at the ends. Each change shows at once and again after a reload.
- **Changing a row from the summary**: each section of the summary has one "Modifica", and no row has its own. "Modifica" of the ingredients and of the steps opens their list, where a row can be edited, added and removed; that of the new ingredients opens their hub, which offers each new ingredient.
- **Incomplete entry**: start a line and leave it after the ingredient in a grouped list: the list marks it "Da completare" with "Completa", and "Avanti" does not move.
- **New ingredient**: type a name not in the database: the note `"<nome>" non è tra gli ingredienti: sarà creato dopo la ricetta.` appears while typing; the line shows "Nuovo"; the summary marks it and lists it under "Ingredienti nuovi da creare?" with its answers. Renaming the line to an existing ingredient removes it from that line.
- **Suggestions**: the ingredient input suggests the database's ingredients; a second step of a grouped list suggests the group of the first.
- **Lists after reload and closed tab**: with two lines, two steps and a new ingredient, reload and close/reopen the tab: everything is restored, "Riprendi la ricetta iniziata" goes to the first screen not done.
- **Entry address typed**: with an empty draft, type `/aggiungi/ricetta/ingredients/1/ingredient`: the page ends on `/aggiungi/ricetta/title` and Back does not return to the typed address; with the list reached, `/aggiungi/ricetta/ingredients/9/ingredient` ends on the list screen.
- **New ingredients, one at a time**: write a recipe whose lines name two new ingredients. After the steps the hub lists them in order of first use, "Crea" opens the first field with "Ingrediente nuovo: <nome>" and no progress line. "Avanti" on the hub is refused with "Completa gli ingredienti segnati." until both are described. Inside an ingredient, "Precedente" and the browser's Back show each answer; after its last field the hub offers the next one. Then "Avanti" goes to the summary, which shows both with their answers.
- **Rename a line**: with a new ingredient described, change its line to another name: that ingredient disappears from the hub, and its answers with it.
- **Draft kept on a refused save**: complete a recipe with the title of an existing one and press "Salva la ricetta": "La ricetta non è stata salvata:" says that the id already exists, and "Correggi" opens the title; reload: the answers are still there, and `/aggiungi` offers "Riprendi la ricetta iniziata".
- **Title suggestion**: type `torta al Cioccolato` in "Titolo?" and press "Avanti": the screen stays, with the focus on "Usa «Torta al cioccolato»", next to "Tieni «Torta al Cioccolato»"; "Usa" moves on and the summary shows "Torta al cioccolato". "Avanti" on the title asks again after "Tieni".
- **Title proper name**: type `torta Sacher`, "Avanti", then "Tieni «Torta Sacher»": the next screen opens and the summary shows "Torta Sacher".
- **Title changed**: with the two buttons shown, change the title to `Torta al limone`: they disappear and "Avanti" moves on.
- **Title with no suggestion**: type `torta al limone` and press "Avanti": the next screen opens at once and the summary shows "Torta al limone".
- **Photos**: in the summary choose a photo for the recipe, open "Modifica" and come back: its name is still shown. Choose another file: the new name replaces it. "Togli" removes it, with the focus on its control. Choose one again and reload: no photo is shown and the answers are still there.
- **Photos and server stopped**: choose a photo, stop the server and press "Salva la ricetta": the summary shows "L'invio non è riuscito. Controlla la connessione e riprova." with the photo still chosen. Start the server and press it again: the recipe is saved with its photo.
- **Photos prepared**: in Chrome and in Safari, add a recipe with a photo taken in portrait with a phone, with the place recorded: "Preparo la foto…" shows for a moment and the save button waits; the recipe page shows the photo upright. Save the served file (`/foto/ricette/<id>`): it is a JPEG of at most 1200 px and 400 000 bytes, with no place (Preview, Inspector). Repeat from Safari on an iPhone once the site is reachable from it over HTTPS.
- **Unreadable photo**: with a photo chosen, choose a text file renamed `.jpg`: "Il file non è leggibile. Scegli un'immagine JPEG, PNG o WebP." shows at the control and the photo chosen before stays.
- **Look and phone** for the new screens: at 360 and 1280 px the hub, an ingredient's entry screen and the recipe summary with errors, two new ingredients and a chosen photo with a long file name read as part of the paper cookbook, nothing overflows, and the buttons are easy to tap.
- **Look and phone**: at 360 and 1280 px a screen (also the groups, list and entry screens with several long entries) reads as part of the paper cookbook (palette, serif headings), the input and buttons are easy to tap, nothing overflows.
- **JavaScript disabled**: the choice page and the menu work; a screen shows the question and a note that JavaScript is needed.

## Back button

Run `npm run build && npm run data:update && npx vite preview` with some content imported.

- **Look**: on a long recipe, at 360 and 1280 px, a rounded cream-and-brown button with a drawn return arrow stays at the bottom right and hides no control.
- **Ways back**: open an ingredient, then one of its recipes, and press the button twice: `/schedario` shows with no card open, then the home. Open a recipe in a new tab, press the button and then the browser's Back: `/schedario`, then the recipe again. With JavaScript disabled, reload an ingredient page and click the button: the ingredient list shows.
- **Draft**: answer three screens of a recipe, press the button on the fourth: `/aggiungi` shows, and "Riprendi la ricetta iniziata" opens the fourth screen with the three answers kept.
- **Card**: open a card from a tab, and from `/schedario#<id>` in a new tab: the button shows above the dimming at the bottom right, visibly fainter than on the box, at 360 and 1280 px; clicking it does nothing and Tab does not reach it. After Esc it is in full colour and goes to the home.

## Ingredient list

- **Look**: with many ingredients, `/ingredienti` lists the names in the cookbook palette, as links in the content column.

## Ingredient page

Run `npm run build && npm run data:update && npx vite preview` with ingredients imported (some with a photo, some without, with different diets, costs, months, origins and recipes) and open `/ingredienti/<id>`.

- **Months strip**: the cells of the months the ingredient is in are highlighted, all twelve when it has none. Their initials use the darker shade of the diet colour (`--accent-ink`), readable on the pale background; the others do not.
- **Collapsed by default**: with recipes, only the summary shows; a click opens the list and a second click closes it.

## Recipe page

Run `npm run build && npm run data:update && npx vite preview` with recipes imported (some with a photo, some without, with different diets, difficulties and units) and open `/ricette/<id>`.

- **Servings control**: type, click and clear the field and use "+" and "−": the field and the quantities follow each value live; an empty or out-of-range value falls back to the last valid one; letters are dropped. "−" and "+" are disabled at their limits.
- **Without JavaScript**: the page shows the recipe's own servings and quantities, complete and readable.
- **Groups**: with ingredient groups and step groups, the subheadings and the bold group names stand out from the lines and steps, the step numbers run on across the groups, and each number stays aligned with its text.
- **Shopping list**: with a recipe that has ingredient groups, the sheet closes with ✕, Esc and a click outside, each time; after a change of servings it shows the amounts at the new servings. With a short and a long list: ruled lines with the text sitting on them, round holes at the left edge through which the page behind shows, a ragged right edge, and a long list scrolls inside the sheet.

## Home

Run `npm run build && npm run data:update && npx vite preview` and open `http://localhost:3000`.

- **Embroidered title**: "Ricettario collaborativo" reads as embroidery in pastel thread, with visible stitches, vintage and readable at a glance.
- **Box at rest**: the box is centred under the title and shows the painted chest (box and closed lid). Nothing moves while the page is idle; on hover the whole image gets slightly darker and returns afterwards.
- **Drawings**: open the three files in `src/lib/assets/home/` on a coloured background: the box shows the body and its opening, the closed lid covers the opening and hinges on the hinge line, the open lid sits above it; all inside the margin, with no visible banding or noise.
- **Keyboard**: Tab until the box has a visible focus indicator; Enter opens it as a click does.
- **Without JavaScript**: the box is a plain link and `/schedario` opens.
- **Open and land**: the lid turns on its back hinge in one continuous 3D motion of about 1 s: the front edge rises well above the dome while the inside of the lid comes into view below it, then the lid leans back and stands open. It looks like one solid lid, never squashed, missing, doubled or mirrored (to slow it down: Chrome DevTools, Animations panel, 10%). The view then zooms into the opening, blurred, while a plain wood-coloured frame around a plain cream inside fades in (about 2.2 s in all from the click), and `/schedario` appears with no animation or colour change of its own. Repeat on a phone-sized viewport: the zoom stays smooth.
- **Second click**: a click while the box is opening changes nothing; a single Back returns to the home, which shows the box closed and at rest.
- **Modified click**: Cmd or Ctrl with a click, or the middle button, opens `/schedario` in a new tab and the box does not move.
- **Add button during the opening**: click the box and, while the lid is opening, "+ Aggiungi"; then the same with the network throttled in DevTools, so that `/aggiungi` takes more than 2 seconds: `/aggiungi` opens and stays, `/schedario` never shows, and one Back returns to the home with the box closed and at rest.
- **Other ways of leaving**: click the box and, during the opening, choose "Ingredienti" from the menu; again with "Ricette"; then, on a home reached from `/ingredienti`, click the box and press the browser's Back during the opening: the pages shown are `/ingredienti`, `/schedario` (one Back returns to the home) and `/ingredienti`, and none changes by itself afterwards.
- **Box click while a link is loading**: with the network throttled so that `/aggiungi` and `/ingredienti` take more than 2 seconds, click "+ Aggiungi" and then the box; then the same choosing "Ingredienti" from the menu before the box: each time the box opens with its lid movement and zoom, `/schedario` shows, the page chosen first never does, and one Back returns to the home with the box closed and at rest.
- **Leaving again during that opening**: with the same throttling, click "+ Aggiungi", then the box, and during the opening choose "Ingredienti" from the menu: `/ingredienti` shows and stays; neither `/aggiungi` nor `/schedario` shows.
- **Box click while Back is loading**: on a home reached from `/ingredienti`, with the same throttling, press the browser's Back and then click the box twice before `/schedario` shows: the box never moves, `/schedario` opens, and one Back from it returns to `/ingredienti`.
- **Another link, then the box, while Back is loading**: on a home reached from `/ingredienti`, with the same throttling, press the browser's Back, then click "+ Aggiungi", then the box: the box does not move, `/schedario` opens, `/aggiungi` never shows, and one Back returns to `/ingredienti`.
- **Reduced motion**: with `prefers-reduced-motion: reduce`, a click opens `/schedario` at once, with no movement on the home.

## Card index

Run `npm run build && npm run data:update && npx vite preview` with recipes imported under several letters (some with an `index_title`), with the three diets, one with a photo and one with many ingredients, and open `/schedario`.

- **Open and close**: a click on a tab makes the card rise from its tab and grow over the box while the dimming fades in. Back shrinks the card into its tab, and Forward slides it out again; the box does not move.
- **Click inside, outside and Escape**: a click inside keeps the card open; a click outside or Escape slides it back into its tab. Back then leaves the card index: no card reopens.
- **Turned round**: pressing Escape while the card is still sliding out sends it back into its tab from where it is, with no jump.
- **Direct address**: `/schedario#<id>` in a new tab shows the card at rest at once; closing it slides it back towards its tab.
- **Leaving the page**: "Vai alla ricetta" opens the recipe page at once, with no movement of the card.
- **Reduced motion**: the card and the dimming appear and disappear at once, with no movement or fade.
- **Unknown id**: `/schedario#nope` shows the box with no card open.
- **Paper and tape**: each card reads as a paper index card with a border and faint ruled lines; its photo looks taped on with sticky tape.
- **Box and scroll**: at 1280 px the page reads as a box of index cards seen from above, in a plain wood-coloured frame with a plain cream inside, the dividers `A` to `Z` from top to bottom and each tab coloured by diet, its index part in bold. The mouse wheel scrolls the page normally.
- **Phone**: at 360 px a tab opens its card, and a click outside slides it out and back in; a tall card scrolls inside once at rest.
- **Tabs across the divider**: at 360 and 1280 px the tab of `A` touches the left end of its divider and the tab of `Z` the right end, the tabs in between step evenly, and no tab leaves the divider. Resizing the window (no reload) keeps this.

## Ingredient card

Run `npm run build && npm run data:update && npx vite preview` with recipes whose ingredients cover the three diets, one with a photo and many allergens. Use a window 1280 px wide unless a step says otherwise.

- **Open from the card index**: with a recipe card open on `/schedario`, click "Zucca": its card appears to the right of the recipe card, which does not move; the address is still `/schedario#<id>`.
- **Open from the recipe page**: click "Zucca" on a recipe page: its card appears to the right of the page column; the page is not dimmed, does not move or scroll, and the address is unchanged.
- **Modified click**: Cmd (or Ctrl) and click on an ingredient name opens the full page in a new tab, with no ingredient card.
- **Look**: at 1280 × 720, ingredients of the three diets, from a recipe card and from a recipe page: each reads as a paper card in its diet colour, matching the recipe card, its photo taped on, and hides nothing of the recipe card, the page column or the back arrow. A tall one scrolls inside.
- **Replace**: click "Zucca", then "Riso", then "Riso" again: one card shows "Zucca", then "Riso", still "Riso".
- **Narrow screen**: at 360 px, and on a recipe page at 1100 px, an ingredient name opens the full ingredient page.
- **Window narrowed while open**: narrow the window with an ingredient card open: it closes, a recipe card stays open, and the arrow of a recipe page is back to full colour.
- **Link to the full page**: "Vai all'ingrediente" opens the ingredient page; the browser's Back returns to the recipe with no ingredient card.
- **Click and Escape on a recipe page**: a click inside the ingredient card closes nothing; "+" of the servings closes it and raises the servings; opened again, Escape closes it.
- **Ingredient card first**: on `/schedario` with both cards open, press Escape twice; open both again and click the dimmed area twice: each first action closes only the ingredient card, each second one the recipe card, ending at `/schedario`.
- **Back with both cards open**: on `/schedario`, Back closes both cards at once; Forward reopens only the recipe card.
- **Faded arrow**: with an ingredient card open on a recipe page, a click on the faded arrow changes nothing; after Escape the arrow is in full colour and goes to `/schedario`.
- **Keyboard**: Tab to an ingredient name and press Enter: focus is on the ingredient card; Escape puts it back on the name.

## Service worker and PWA install

- **Service worker**: run `npm run build && npm run data:update && npx vite preview`, open `http://localhost:3000` in Chromium and check DevTools > Application > Service Workers: `/service-worker.js` is activated. After a reload it controls the page, and the page content is unchanged.
- **Install**: Chromium's address bar shows the install icon. Installing opens the app in its own window, and the install prompt and the installed app show the chest icon (not a white disc on green). Installing from the iPhone home screen needs HTTPS and is not supported yet.

## Repository

- **Migration**: after a pull or a checkout that adds a migration, run `npm run dev`: `/schedario` answers 200, not 500.
- **Caches**: after `npm ci`, `npm config get cache` and `npm config get devdir` point under `.cache/`, and `git status` is clean.
- **Nothing left behind**: after `npm run build` and all the project checks, `git status --porcelain` is empty.
- **Other worktrees**: a copy of the project in `.worktrees/other/` with errors makes no check fail and does not show in `git status`; delete the copy after.
- **Fresh clone**: in a clean clone, run the commands of [Setup and run](../README.md#setup-and-run) and then every check of [`conventions.md`](conventions.md#project-checks), in order; each must succeed with no extra step.
- **Checks detect violations**: put each line in a temporary `src/bad.ts` in turn: `var x: any = 1; export { x };` (lint), `export  const a  =1` (format), `export const a: number = 'x';` (types). `npm run lint`, `npm run format:check` and `npm run check` must then exit non-zero, respectively. Delete the file after.
- **E2E port**: with another process listening on port 4179 (`node -e "require('net').createServer().listen(4179)"`), `npm run test:e2e -- tests/e2e/home.spec.ts` passes; stop the listener afterwards. Two worktrees running it at the same time both pass.

## Git hooks

Make every test commit in a throw-away clone, never on a real branch and never changing the shared `.git/config`: `git clone . "$TMPDIR/hooks-check"`, then `npm ci` there (it sets the clone's own `core.hooksPath`). Delete the clone and the worktree afterwards (`rm -rf "$TMPDIR/hooks-check" "$TMPDIR/hooks-check-wt"`).

- **Formatting**: a staged `src/x.ts` containing `export  const a  =1;` commits, and the committed file reads `export const a = 1;`.
- **Lint**: a staged `src/x.ts` containing `var x: any = 1; export { x };` is refused, and no commit is created.
- **Staged only**: a file with a lint error left unstaged does not block the commit of another file, and stays untouched.
- **Ignored files**: staged files under `docs/` or `tests/fixtures/content/`, and a `.md` file, commit.
- **Messages**: `git commit -m "added some hooks"` is refused; `git commit -m "feat: x"` and `git merge --no-ff <branch>` are accepted.
- **Fresh worktree**: in the clone, `git worktree add ../hooks-check-wt` (inside `$TMPDIR`); a commit there is refused with a message to run `npm ci`.
- `git stash list` in the clone is the same before and after a commit, whether it succeeds or is refused.

## CI (first PR)

On the first PR to `master`, the run shows the jobs `checks`, `openspec`, `commitlint` and `audit`. The `checks` log has no browser download, and an `npm audit` finding appears as a warning annotation, not a failure.

## Publishing online

Done once, in this order. Every merge into `master` then publishes the site by itself (`.github/workflows/deploy.yml`, run "Deploy"). Everything is on free plans: **if a page asks for a payment card, stop and do not add it**.

Keep the values you copy in a private note until step 7, then delete it. Never put them in a file of the project or in a chat.

1. **Cloudflare account.** Sign up at <https://dash.cloudflare.com/sign-up> (free plan, no payment card) and open the link in the verification email. Then turn on two-step verification: "My Profile" > "Authentication".
2. **Address of the site.** In the dashboard open "Workers & Pages". "Your subdomain" (with "Change") is the middle part of the address: `https://recipes-book.<subdomain>.workers.dev`. If you are asked to choose one first, choose it.
3. **Database.** Open "D1 SQL database" > "Create Database". Name: `recipes-book`, exactly. As location choose Western Europe (no jurisdiction needed). "Create", then copy the database ID shown on its page.
4. **Account ID.** "Workers & Pages" > "Account Details" > copy button next to "Account ID".
5. **API token** (lets GitHub publish for you). Profile icon, top right > "Settings" > "API tokens" > "Create token".
   - Choose the template "Edit Cloudflare Workers".
   - Add one permission: "Account", "D1", "Edit".
   - As account resources include only your account. If zones are asked, choose all zones of that account (you have none).
   - "Continue to summary" > "Create token". Copy it now: it is shown only once.
6. **Google.** On the page of your Google client ([`google-login.md`](google-login.md)) add a second "Authorized redirect URI": `https://recipes-book.<subdomain>.workers.dev/accesso/google`. Keep the local one.
7. **GitHub secrets**, before the first merge. In the repository: "Settings" > "Secrets and variables" > "Actions" > "New repository secret", once for each name:

   | Name                    | Value                                            |
   | ----------------------- | ------------------------------------------------ |
   | `CLOUDFLARE_API_TOKEN`  | the token of step 5                              |
   | `CLOUDFLARE_ACCOUNT_ID` | step 4                                           |
   | `D1_DATABASE_ID`        | step 3                                           |
   | `GOOGLE_CLIENT_ID`      | as in your `.env`                                |
   | `GOOGLE_CLIENT_SECRET`  | as in your `.env`                                |
   | `OWNER_EMAIL`           | your Google email: that account manages the site |

8. **Publish.** Merge the pull request into `master` when CI is green, then open "Actions" > "Deploy" and follow the run. A red step says what is wrong: "Check the settings" names the missing secrets. After fixing a setting: "Re-run jobs" > "Re-run all jobs". The deploy loads no content: a new database starts with no courses, units, categories or tools.
9. **First visit.** Open the address of step 2 and sign in with the owner's account (a new Google address can take a few hours to work). Check: an invite from "Gestione utenti" lets a second Google account in; the site works on a phone.
10. **Free plan limits.** A recipe needs the lists (a course at least), which a new database does not have: do this once they are there. Add a long recipe titled `Prova limiti`: 30 ingredient lines, two of them new ingredients called `Prova uno` and `Prova due`, 10 long steps, and a photo for the recipe and for each new ingredient. It must save and open. Then "Workers & Pages" > `recipes-book` > "Observability": open the `POST` request to `/aggiungi/ricetta/riepilogo` and read `$workers.cpuTimeMs`. It should be under 10, with no error 1102. If it is not, or the save fails, report it.
11. **Remove the test recipe.** "D1 SQL database" > `recipes-book` > "Console". Run these one at a time, in this order, with "Execute":

    ```sql
    DELETE FROM recipe WHERE id = 'prova-limiti';
    ```

    ```sql
    DELETE FROM ingredient WHERE id IN ('prova-uno', 'prova-due');
    ```

    The log keeps its line about the save (`activity`: `add_recipe`, `detail = 'prova-limiti'`), by design.

## Staging site

A second copy of the site with invented data, published from `develop` after the project checks
(`.github/workflows/staging.yml`, run "Staging"). Done once, in this order, after [Publishing online](#publishing-online).

1. **Database.** As in step 3 of "Publishing online", create a second one named `recipes-book-staging`, exactly, and copy its database ID.
2. **GitHub secret.** Add `STAGING_D1_DATABASE_ID` with that ID, as in step 7. The other secrets are reused as they are: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID` (production's: the run refuses to use it), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OWNER_EMAIL`.
3. **Google.** On the page of your Google client add one more "Authorized redirect URI": `https://recipes-book-staging.<subdomain>.workers.dev/accesso/google`. Keep the others.
4. **First run.** Push `develop`, then open "Actions" > "Staging" and follow the run. A red step says what is wrong.
5. **First sign-in.** Open `https://recipes-book-staging.<subdomain>.workers.dev` and sign in with the owner's account: the synthetic recipes are there.
6. **Data is kept.** Add an ingredient from "Aggiungi", then open the run of step 4 > "Re-run jobs" > "Re-run all jobs" (or push `develop` again). When it is green, the ingredient is still there.

**Reset the data.** "Actions" > "Staging" > "Run workflow", on the branch `develop`. It **deletes everything** in the staging database (added content, accounts, sessions, invites, log), loads the synthetic data again and publishes. The button appears only once the workflow is on `master` (after the next release). "Re-run jobs" on a run started by a push does not reset; on a run started by hand it resets again.

The staging database has no backup.

## Backup

Once, after `.github/workflows/backup.yml` reaches `master` (see [Backup](content.md#backup)):

- **First run**: "Actions" > "Backup" > "Run workflow". The run is green and the branch `backup` appears, with `recipes/`, `ingredients/`, the four lists and `photos/` in both formats; a recipe has its `author` and no file has an email. The other branches are unchanged.
- **Second run**: run it again with nothing added: green, with no new commit.
