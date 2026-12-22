# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Id | Type | Scope | Depends on | Difficulty |
|---|---|---|---|---|
| `back-up-one-level` | feat | One way back: the bottom-right arrow goes up one level, never through history: recipe page → `/schedario` (card closed), ingredient page → `/ingredienti`, any "Aggiungi" wizard step → `/aggiungi` (draft kept), `/schedario`, `/ingredienti`, `/aggiungi` and error pages → home. `← Scheda ricetta` and `← Ingredienti` are removed. With a card open in `/schedario` the arrow is faded and does nothing (the card closes by click outside or Esc). Unchanged: the wizard's `Precedente`, the browser's Back. | — | medium |
| `ingredient-side-card` | feat | Desktop only: clicking an ingredient, on the `/schedario` recipe card or on the recipe page, opens an ingredient card in the empty space on the right, styled like the recipe card: photo if any, name, category, diet, cost, allergens, link to the full ingredient page (no description, no season, no recipe list). Another ingredient replaces its content. Click outside or Esc closes the ingredient card first, then the recipe card. While it is open the arrow is faded and does nothing, on the recipe page too (not dimmed). On phones, and wherever there is no room on the right, the ingredient name is a plain link to the full page. | `back-up-one-level` | medium |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| Home, slow network: with a browser Back still loading, a second click on the box animates and overwrites the history entry gone back to (`home-add-button` evaluation, iteration 4; accepted by the human). | low | low |
| Photo upload leftovers (`site-photo-upload` evaluation): the send error stays after removing photos; submit stays active while photos are processed (a second click may flash an error); a huge image (>270 MP) is reported as unreadable; the "photos too heavy" text also shows on any server error. | low | low |
| Update `drizzle-kit` to 1.0 once stable: it drops `@esbuild-kit`, which brings the old `esbuild` flagged by `npm audit` (4 moderate; dev tooling only, its dev server is never started). | low | low |
| `npm audit`: 3 high on `tar`, which OpenSpec 2.x brings in through its `skills` dependency (dev tooling only). Update `@fission-ai/openspec` once it is fixed. | low | low |
| Photo inbox leftovers (from the `photo-flow` evaluation): the photo comment in the two templates and in `pasta.yaml` / `olio.yaml` still says the import "replaces" the photo (the original is now kept); a tracked `<id>.WEBP` (uppercase) next to an inbox photo gives "two photos"; no import-level test for an ingredient photo from the inbox; the `docs/content.md` table rows are not aligned. | low | low |
| Small leftovers of the add core (`checkAnswer`/`parseAnswer`, from the terminal and wizard evaluations): `months` and `origin` lists accept duplicates (`['IT','IT']`); a typo in a numeric option list (months) reads `"NaN" non è tra le scelte possibili.`; a non-string value for a `choice` field reads `"[object Object]" non è tra le scelte possibili.` (only hand-built requests); the server action does not trim string values (the wizard does); two Italian messages in `submit.ts` are not in `labels.ts`; "nothing sent before the end" has no automated test. | low | low |
| Small leftovers of the site wizard (from the lists and finish evaluations): `removeEntry` has no range guard (not reachable from the UI); `entryOf`/`fieldsAsked` in `flow.ts` call `pendingOf(draft)` without the database's ingredients while `submit`, `inputOf` and the hub pass them, so an ingredient created by someone else while a draft is open can shift a position (answers stay keyed by id); `docs/manual-steps.md` "Aggiungi" has two "Look and phone" bullets to merge. | low | low |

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
| Share the app with friends through Tailscale (private network, HTTPS). Before opening the site, block the pages that write content (the "Aggiungi" wizard has no guard and no login). | mid | low |
| Host the site on Cloudflare (Pages). | mid | low |
| Long term: the cloud database (e.g. Cloudflare D1) as the single source of truth, written from the site, with a periodic one-way export to YAML in git as a backup; no local edits flowing back. Needs a new adapter, photos in object storage (R2), and a change to ADR 0002. Check the free-tier limits before deciding. | mid | low |
| Nutritional values of ingredients (e.g. kcal per 100 g). | low | low |
| Site in Italian or English, with automatic translation of the content. | low | low |

### Tooling

| Idea | Impact | Urgency |
|---|---|---|
| Process: the Chef follows the recipe title casing rule (upper case only for the first letter and proper names), like the add wizard and terminal. | mid | low |
| Browser e2e tests (Chromium, WebKit) in CI, when the cookbook page arrives. Browsers downloaded inside the repository (git-ignored), not in `~/Library/Caches`. | mid | low |
| Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian). | low | low |
| `pr-description` skill: an agent takes the before/after screenshots it lists today (needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload. | low | low |
