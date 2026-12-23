# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Id | Type | Scope | Depends on | Difficulty |
|---|---|---|---|---|
| `user-roles` | feat | Levels: read; read + add; read + add + edit; owner (also manages users, cannot be blocked). Owner-only "Gestione utenti" screen to change levels, block and make invite links. Activity log (sign-ins, recipes added, level changes, blocks) in a D1 table, not shown by the site. | `google-login` | medium |
| `cloud-add` | feat | "Aggiungi" writes to D1 for users allowed to add; photos shrunk in the browser (`sharp` does not run on Workers). Each added recipe is recorded in the activity log. | `d1-photos`, `user-roles` | hard |
| `recipe-origin` | feat | "Autore": who added the recipe, set automatically (existing recipes: Letizia). "Ideatore": who invented it, person, book or site, optional free text (today's `source` values). New optional link to the recipe on another site. | `cloud-add` | easy |
| `cloud-deploy` | feat | Merge into `master` deploys with GitHub Actions (D1 migrations, build, `wrangler deploy`) on a free `workers.dev` address. Zero cost, no payment card. | `recipe-origin` | medium |
| `yaml-backup` | feat | Automatic one-way YAML export of the recipes to a `backup` branch of this repository, never emails. Remove the old local commands (`site`, `content:add`, `content:import`, `start`). | `cloud-deploy` | medium |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| Home, slow network: with a browser Back still loading, a second click on the box animates and overwrites the history entry gone back to (`home-add-button` evaluation, iteration 4; accepted by the human, to be handled with the back buttons refactor). | low | low |
| Photo upload leftovers (`site-photo-upload` evaluation): the send error stays after removing photos; submit stays active while photos are processed (a second click may flash an error); a huge image (>270 MP) is reported as unreadable; the "photos too heavy" text also shows on any server error. | low | low |
| Update `drizzle-kit` to 1.0 once stable: it drops `@esbuild-kit`, which brings the old `esbuild` flagged by `npm audit` (4 moderate; dev tooling only, its dev server is never started). | low | low |
| `npm audit`: 3 high on `tar`, which OpenSpec 2.x brings in through its `skills` dependency (dev tooling only). Update `@fission-ai/openspec` once it is fixed. | low | low |
| Photo inbox leftovers (from the `photo-flow` evaluation): the photo comment in the two templates and in `pasta.yaml` / `olio.yaml` still says the import "replaces" the photo (the original is now kept); a tracked `<id>.WEBP` (uppercase) next to an inbox photo gives "two photos"; no import-level test for an ingredient photo from the inbox; the `docs/content.md` table rows are not aligned. | low | low |
| Small leftovers of the add core (`checkAnswer`/`parseAnswer`, from the terminal and wizard evaluations): `months` and `origin` lists accept duplicates (`['IT','IT']`); a typo in a numeric option list (months) reads `"NaN" non è tra le scelte possibili.`; a non-string value for a `choice` field reads `"[object Object]" non è tra le scelte possibili.` (only hand-built requests); the server action does not trim string values (the wizard does); two Italian messages in `submit.ts` are not in `labels.ts`; "nothing sent before the end" has no automated test. | low | low |
| Small leftovers of the site wizard (from the lists and finish evaluations): `removeEntry` has no range guard (not reachable from the UI); `entryOf`/`fieldsAsked` in `flow.ts` call `pendingOf(draft)` without the database's ingredients while `submit`, `inputOf` and the hub pass them, so an ingredient created by someone else while a draft is open can shift a position (answers stay keyed by id); `docs/manual-steps.md` "Aggiungi" has two "Look and phone" bullets to merge. | low | low |
| Sign-in leftovers (`google-login` evaluations): an owner `POST /utenti?/create` sent as `text/plain` answers 500 (only hand-built requests); a save with an expired session shows the upload error instead of the sign-in page (draft kept); no test reads the session `Set-Cookie` attributes; `site-add-wizard` "Saving is suspended" and `site-access` "Closed site" wording ignore visitors and SvelteKit's own 308/403 answers; the invite name limit (60) is written three times; the README says every page has a ☰ button, but visitors see none; an old e2e test in `add-wizard.spec.ts` covers a removed requirement. | low | low |

### Frontend

| Idea | Impact | Urgency |
|---|---|---|
| Back buttons refactor: there are too many ways to go back and they are confusing. To be explored in its own session. | mid | high |
| Inside of the `/schedario` box (and of the home zoom's top view) in the floral paper of the open lid, as a small repeating image, instead of plain cream. | low | low |
| Rethink the home title in a font the human chooses (open licence, saved in the repository), possibly for other text too: one colour for both words, no dashed border, no dashed rectangular frame. | low | low |
| Letters of the chest-opening transition in the schedario divider colour. The human redraws the transition images (`src/lib/assets/home/`); check whether any code change is needed. | low | low |
| Check by hand the shopping list sheet with a long list (it scrolls inside the sheet, rows stay on the rules) once a recipe with groups has many ingredients: today's recipes only give short lists. | low | low |

### Features

| Idea | Impact | Urgency |
|---|---|---|
| Edit recipes from the site (the "add + edit" level has no effect until then). | mid | low |
| Add a recipe from a link or a text with an LLM, after the migration: read `schema.org/Recipe` data without an LLM when present; LM Studio locally to translate and match ingredients; send a draft to the online database, reviewed in the summary screen before saving. No database sync. | mid | low |
| Nutritional values of ingredients (e.g. kcal per 100 g). | low | low |
| Site in Italian or English, with automatic translation of the content. | low | low |

### Tooling

| Idea | Impact | Urgency |
|---|---|---|
| Process: make the repository public, with `master` protected (PR and green CI required). The human does it on GitHub after a check of the history for secrets; update `AGENTS.md` ("private repository"). | mid | mid |
| Process: remove the Chef and the content sessions once `cloud-add` is online (YAML files stop being the source of truth). | mid | mid |
| Process, after `d1-read`: `chef.md`, `orchestrator.md` and the `pr-description` skill still name `data/photos/`; `npm run content:import` no longer checks a content batch on an already loaded database (it needs a fresh `D1_STATE_PATH`). | mid | mid |
| Process: move "Git conventions" out of `AGENTS.md` into its own file, read only by the agents that need it. | mid | low |
| Process: the Chef follows the recipe title casing rule (upper case only for the first letter and proper names), like the add wizard and terminal. | mid | low |
| Browser e2e tests (Chromium, WebKit) in CI, when the cookbook page arrives. Browsers downloaded inside the repository (git-ignored), not in `~/Library/Caches`. | mid | low |
| Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian). | low | low |
| `pr-description` skill: an agent takes the before/after screenshots it lists today (needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload. | low | low |
