# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Id | Type | Scope | Depends on | Difficulty |
|---|---|---|---|---|

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| Home, slow network: with a browser Back still loading, a second click on the box animates and overwrites the history entry gone back to (`home-add-button` evaluation, iteration 4; accepted by the human). | low | low |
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
| Edit recipes from the site (the "add + edit" level has no effect until then). | mid | low |
| Add a recipe from a link or a text with an LLM, after the migration: read `schema.org/Recipe` data without an LLM when present; LM Studio locally to translate and match ingredients; send a draft to the online database, reviewed in the summary screen before saving. No database sync. | mid | low |
| Nutritional values of ingredients (e.g. kcal per 100 g). | low | low |
| Site in Italian or English, with automatic translation of the content. | low | low |

### Tooling

| Idea | Impact | Urgency |
|---|---|---|
| Process: make the repository public, with `master` protected (PR and green CI required). The human does it on GitHub after a check of the history for secrets; update `AGENTS.md` ("private repository"). | mid | mid |
| Process: remove the Chef and the content sessions once `cloud-add` is online (YAML files stop being the source of truth), and the `content:import` command with them. Next step after this session. | mid | high |
| Process, after `d1-read`: `chef.md`, `orchestrator.md` and the `pr-description` skill still name `data/photos/`; `npm run content:import` no longer checks a content batch on an already loaded database (it needs a fresh `D1_STATE_PATH`); `chef.md` does not mention the recipe `link`. | mid | mid |
| Process: move "Git conventions" out of `AGENTS.md` into its own file, read only by the agents that need it. | mid | low |
| Process: the Chef follows the recipe title casing rule (upper case only for the first letter and proper names), like the add wizard and terminal. | mid | low |
| Staging site: every push to `develop` runs the checks and, only if green, publishes a second Worker with its own D1 database (GitHub secrets, Google redirect URI, publishing guide). No PR and no new branch; no backup; data from `content/`. After the first publication. | mid | mid |
| Deploy of `master`: it does not wait for the CI checks, only the manual "merge when green" protects it (see also the public repository idea). | low | low |
| Browser e2e tests (Chromium, WebKit) in CI, after the staging site. First: sign-in and menu, adding a recipe with a photo, cards, at 360 and 1280 px, with a ready-made session instead of Google; drop the covered manual steps. Browsers downloaded inside the repository (git-ignored), not in `~/Library/Caches`. | mid | low |
| Agents stop for manual approval on some tests (backup tests write a `.git/config`, "loopback only" e2e tests need the LAN): the sandbox blocks both, so they run outside it. Make them run without approval. | mid | low |
| Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian). | low | low |
| `pr-description` skill: an agent takes the before/after screenshots it lists today (needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload. | low | low |
