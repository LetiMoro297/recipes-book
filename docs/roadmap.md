# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Id | Type | Scope | Depends on | Difficulty |
|---|---|---|---|---|
| `tests-docs-cleanup` | chore | No test reads Markdown any more: remove those checks and the spec requirements asking for them; the test that CI runs every project check keeps the commands listed in the test. Shorten `README.md`. Split `docs/manual-steps.md`: publishing, staging and backup go to `docs/publishing.md`, with half a page on going back to the previous version, recovering the database and deleting the owner's sessions from the Cloudflare console (lost phone); the browser checks shrink to about ten, done before a release. Test runs delete their own temporary folder, also after a failure, without touching a parallel run's. Remove `devdir` from `.npmrc`. Remove the service worker; manifest and icons stay. | none | medium |
| `wizard-limits` | fix | On a narrow phone (360 px) the back arrow no longer covers "Avanti"; the browser test clicks again instead of pressing Enter. A recipe is for at most 30 people; preparation and cooking at most 2880 minutes each; the servings control of the recipe page stays 1 to 99. The 10 MB limit of a save counts the bytes as they arrive, also without `Content-Length`. Choosing a photo of any size stays possible: the browser compresses it before sending. | `tests-docs-cleanup` | medium |
| `photo-cache-headers` | feat | Photos answer with an `ETag`, and 304 when unchanged. Security headers on every page: Content-Security-Policy, `frame-ancestors`, `Referrer-Policy`. | `tests-docs-cleanup` | medium |
| `card-link-contrast` | fix | The link "Vai alla ricetta" and the one of the ingredient card reach a contrast of 4.5:1 for the three diets (`--accent-ink`). | `tests-docs-cleanup` | easy |
| `allergens-declared` | feat | The question "Allergeni?" becomes required, with an explicit "Nessuno"; ingredients saved before without allergens show "non indicato" instead of nothing. A recipe using one warns that its allergens are incomplete and names the ingredient. | `wizard-limits` | medium |
| `recipe-edit` | feat | Second session. Edit recipes, photo included (add, replace, remove), for the level `edit`: from the recipe page to the wizard summary filled with the data, same screens as adding. The address does not change with the title; the author stays; a concurrent second save is refused with a warning. Browser e2e tests. | `synthetic-content` | hard |
| `ingredient-edit` | feat | Second session. The same for ingredients. | `recipe-edit` | medium |
| `recipe-delete` | feat | Second session. Only the owner deletes a recipe, after a confirmation; final (no undo from the site). | `recipe-edit` | easy |
| `ingredient-delete` | feat | Second session. Only the owner deletes an ingredient, after a confirmation; if recipes use it, a warning pop-up. Those recipes keep showing its name, have a warning at the top and a triangle with "!" next to everything computed from ingredients (today diet and allergens); their card in the schedario is light red; the missing ingredient opens a red screen "Ingrediente mancante!". Creating an ingredient with the same name again restores them. Browser e2e tests. | `ingredient-edit`, `recipe-delete` | medium |
| `manage-lists` | feat | Second session, still to explore. Courses, units, tools and ingredient categories: in the wizard a choice "Altro" opens a text screen; the entry is cleaned (spaces, first letter upper case) and added to the list. Only the super user corrects entries, on a "Gestione" page. Open: whether the super user is the owner or a new level; units stay lower case and may have a plural; near duplicates; splitting it in two changes. | `recipe-edit` | to agree |

Session `20261228-0903` does the changes from `tests-docs-cleanup` to `allergens-declared`; a second session does the rest.

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| The backup cannot be restored: the import refuses its `author` field and `.jpg` photos (tried on 2026-12-28), and users and invites are not in it. A restore command with a round-trip test; it changes ADR 0007 and 0008 ("never back"), so it needs a new ADR. | high | mid |
| Photo upload leftovers (`site-photo-upload` evaluation): the send error stays after removing photos; a huge image (>270 MP) is reported as unreadable. | low | low |
| ADR 0008 says the repository holds no real content, but the `backup` branch (ADR 0007) and git history do: name the exception. | low | low |
| Update `drizzle-kit` to 1.0 once stable: it drops `@esbuild-kit`, which brings the old `esbuild` flagged by `npm audit` (4 moderate; dev tooling only, its dev server is never started). | low | low |
| `npm audit`: 3 high on `tar`, which OpenSpec 2.x brings in through its `skills` dependency (dev tooling only). Update `@fission-ai/openspec` once it is fixed. | low | low |
| Recipe link leftovers (`recipe-origin`): `https://www.` is accepted and shows as an empty link; a very long host may overflow on a phone (not checked). | low | low |
| Photo inbox leftovers (from the `photo-flow` evaluation): the photo comment in the two templates and in `pasta.yaml` / `olio.yaml` still says the import "replaces" the photo (the original is now kept); a tracked `<id>.WEBP` (uppercase) next to an inbox photo gives "two photos"; no import-level test for an ingredient photo from the inbox; the `docs/content.md` table rows are not aligned. | low | low |
| Small leftovers of the add core (`checkAnswer`/`parseAnswer`, from the terminal and wizard evaluations): `months` and `origin` lists accept duplicates (`['IT','IT']`); a typo in a numeric option list (months) reads `"NaN" non è tra le scelte possibili.`; a non-string value for a `choice` field reads `"[object Object]" non è tra le scelte possibili.` (only hand-built requests); the server action does not trim string values (the wizard does); two Italian messages in `submit.ts` are not in `labels.ts`; "nothing sent before the end" has no automated test. | low | low |
| Small leftovers of the site wizard (from the lists and finish evaluations): `removeEntry` has no range guard (not reachable from the UI); `entryOf`/`fieldsAsked` in `flow.ts` call `pendingOf(draft)` without the database's ingredients while `submit`, `inputOf` and the hub pass them, so an ingredient created by someone else while a draft is open can shift a position (answers stay keyed by id); `docs/manual-steps.md` "Aggiungi" has two "Look and phone" bullets to merge. | low | low |
| Sign-in leftovers (`google-login` evaluations): an owner `POST /utenti?/create` sent as `text/plain` answers 500 (only hand-built requests); a save with an expired session shows the upload error instead of the sign-in page (draft kept); no test reads the session `Set-Cookie` attributes; `site-access` "Closed site" wording ignores visitors and SvelteKit's own 308/403 answers; the invite name limit (60) is written three times; the README says every page has a ☰ button, but visitors see none. | low | low |

### Frontend

| Idea | Impact | Urgency |
|---|---|---|
| Inside of the `/schedario` box (and of the home zoom's top view) in the floral paper of the open lid, as a small repeating image, instead of plain cream. | low | low |
| Rethink the home title in a font the human chooses (open licence, saved in the repository), possibly for other text too: one colour for both words, no dashed border, no dashed rectangular frame. | low | low |
| Letters of the chest-opening transition in the schedario divider colour. The human redraws the transition images (`src/lib/assets/home/`); check whether any code change is needed. | low | low |
| Check by hand the shopping list sheet with a long list (it scrolls inside the sheet, rows stay on the rules) once a recipe with groups has many ingredients: today's recipes only give short lists. | low | low |
| Users page: same row layout for every user. The level menu and buttons always go below name and email, never beside them (today they sit beside a short email). | low | low |

### Features

| Idea | Impact | Urgency |
|---|---|---|
| Add a recipe from a link or a text with an LLM, after the migration: read `schema.org/Recipe` data without an LLM when present; LM Studio locally to translate and match ingredients; send a draft to the online database, reviewed in the summary screen before saving. No database sync. | mid | low |
| Nutritional values of ingredients (e.g. kcal per 100 g). | low | low |
| Sessions, if the site gets a wider audience: a button "Esci da tutti i dispositivi" and sessions of 90 days renewed by use (today 365, fixed). Until then a lost phone is handled by blocking its user; the owner cannot be blocked. | mid | low |
| Site in Italian or English, with automatic translation of the content. | low | low |

### Tooling

| Idea | Impact | Urgency |
|---|---|---|
| Let agents run `npm run test:browser` outside the sandbox without asking each time: exception in `AGENTS.md` and `.claude/settings.json` (browsers do not start in the sandbox; the bb sandbox also refused the run). To explore: browsers isolated in Docker, started by a script agents cannot edit; per-command exception in bb, if any. Process session. | low | low |
| Change worktrees: `npm ci` (slow) fails in the sandbox (`docs/agents/orchestrator.md`, §2). The Orchestrator should run it outside the sandbox, in the same command as `git worktree add`, so agents do not have to. Process session. | mid | low |
| `.claude/settings.json`: remove `rm -rf .cache/test/*` (after `tests-docs-cleanup`) and the `git -C *` rules; limit `git worktree add` and `remove` to `.worktrees/`. `docs/agents/orchestrator.md`, §2: the spawn example says reasoning `high`, the table `medium` or `low`. Process session. | mid | low |
| Allow editing an accepted ADR instead of always writing a new one that supersedes it (`docs/agents/planner.md`). Process session. | low | low |
| Inserts by column position (`sign-in.ts`, `users.ts`): name the columns, when those tables change. | low | low |
| Database index on `recipe_ingredient.ingredient_id`: "recipes using this ingredient" reads the whole table. Only once there are thousands of recipe lines. | low | low |
| `pr-description` skill mentions `content/`, stale after `synthetic-content`. Process session. | low | low |
| `pr-description` skill: an agent takes the before/after screenshots it lists today (needs a browser, see the change `browser-e2e`), saved in a git-ignored folder for the human to upload. Process session. | low | low |
