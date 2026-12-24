# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Id | Type | Scope | Depends on | Difficulty |
|---|---|---|---|---|
| `synthetic-content` | chore | Remove the real recipes, ingredients, lists and photos from `content/`, the `content:import` script, the first load in the deploy and the CI job `content` (a unit test checks the data instead). Synthetic data in `tests/fixtures/content/`, loaded into an empty database by `npm run dev` and the tests; the loading code stays. `content/templates/` stays. Docs and ADRs updated. | — | medium |
| `move-e2e-tests` | chore | Move `e2e/` to `tests/e2e/`. Unit tests stay next to the code. | `synthetic-content` | easy |
| `template-comments` | docs | Templates make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text. | `synthetic-content` | easy |
| `home-back-click` | fix | Home, slow network: with a browser Back still loading, a second click on the box no longer animates and overwrites the history entry gone back to. | — | easy |
| `staging-site` | feat | Every push to `develop` runs the checks and, only if green, publishes a second Worker with its own D1 database (GitHub secrets, Google redirect URI, publishing guide). No PR, no new branch, no backup. The synthetic data is loaded only when the database is empty, so data stays across deploys; a manual action on GitHub resets it. | `synthetic-content` | medium |
| `browser-e2e` | feat | Browser e2e tests in Chromium and WebKit, at 360 and 1280 px, in CI (PR to `master`, push to `develop`) and runnable locally: sign-in and menu, adding a recipe with a photo, cards. Ready-made session instead of Google; app built in CI with the synthetic data; browsers downloaded inside the repository (git-ignored); covered manual steps dropped. Check whether agents can run them in the sandbox. | `move-e2e-tests`, `staging-site` | medium |
| `recipe-edit` | feat | Second session. Edit recipes, photo included (add, replace, remove), for the level `edit`: from the recipe page to the wizard summary filled with the data, same screens as adding. The address does not change with the title; the author stays; a concurrent second save is refused with a warning. Browser e2e tests. | `synthetic-content` | hard |
| `ingredient-edit` | feat | Second session. The same for ingredients. | `recipe-edit` | medium |
| `recipe-delete` | feat | Second session. Only the owner deletes a recipe, after a confirmation; final (no undo from the site). | `recipe-edit` | easy |
| `ingredient-delete` | feat | Second session. Only the owner deletes an ingredient, after a confirmation; if recipes use it, a warning pop-up. Those recipes keep showing its name, have a warning at the top and a triangle with "!" next to everything computed from ingredients (today diet and allergens); their card in the schedario is light red; the missing ingredient opens a red screen "Ingrediente mancante!". Creating an ingredient with the same name again restores them. Browser e2e tests. | `ingredient-edit`, `recipe-delete` | medium |

The human agreed two sessions: this one ends after `browser-e2e`; a second one does the rest.

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| Photo upload leftovers (`site-photo-upload` evaluation): the send error stays after removing photos; a huge image (>270 MP) is reported as unreadable. | low | low |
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

### Features

| Idea | Impact | Urgency |
|---|---|---|
| Add a recipe from a link or a text with an LLM, after the migration: read `schema.org/Recipe` data without an LLM when present; LM Studio locally to translate and match ingredients; send a draft to the online database, reviewed in the summary screen before saving. No database sync. | mid | low |
| Nutritional values of ingredients (e.g. kcal per 100 g). | low | low |
| Site in Italian or English, with automatic translation of the content. | low | low |

### Tooling

| Idea | Impact | Urgency |
|---|---|---|
| Change worktrees: `npm ci` (slow) fails in the sandbox (`docs/agents/orchestrator.md`, §2). The Orchestrator should run it outside the sandbox, in the same command as `git worktree add`, so agents do not have to. Process session. | mid | low |
| Allow editing an accepted ADR instead of always writing a new one that supersedes it (`docs/agents/planner.md`). Process session. | low | low |
| `pr-description` skill mentions `content/`, stale after `synthetic-content`. Process session. | low | low |
| `pr-description` skill: an agent takes the before/after screenshots it lists today (needs a browser, see the change `browser-e2e`), saved in a git-ignored folder for the human to upload. Process session. | low | low |
