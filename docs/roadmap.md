# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Difficulty |
|---|---|---|---|---|
| `add-content-core` | feat | Core shared by the terminal command and the site wizard, for adding a recipe or an ingredient: draft model, field catalogue (question, hint, choices), id from the name, YAML serialization, check with the import rules on a recipe and its new ingredients together. Choices are read from the database. Add only: no editing of existing files. | — | hard |
| `add-content-save` | feat | The single `save` function (the seam for a later cloud move): writes the new ingredients first, then the recipe, as YAML files; refuses an existing id; undoes everything on failure; then runs the import. No git commit: the files stay uncommitted. | `add-content-core` | medium |
| `add-terminal-command` | feat | `npm run content:add`: choose recipe or ingredient, one question at a time with a hint, errors at once, summary; the recipe first, then its missing ingredients. `node:readline`, no new dependency. The photo is out: it prints where to put it. | `add-content-save` | medium |
| `add-site-wizard-shell` | feat | "Aggiungi" menu entry and choice page (recipe or ingredient), wizard mechanism (draft in the browser, back/next, hints, errors), screens of the simple fields, the standalone ingredient path. Write pages always available, no localhost guard. | `add-content-save` | hard |
| `add-site-wizard-lists` | feat | Repeatable screens: ingredient lines (ingredient, quantity, unit, note) and steps, with the question about groups. | `add-site-wizard-shell` | hard |
| `add-site-wizard-finish` | feat | Summary with the import errors, the missing ingredients created one at a time after the recipe, save, import, redirect to the new recipe. | `add-site-wizard-lists` | medium |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| Update `drizzle-kit` to 1.0 once stable: it drops `@esbuild-kit`, which brings the old `esbuild` flagged by `npm audit` (4 moderate; dev tooling only, its dev server is never started). | low | low |
| `npm audit`: 3 high on `tar`, which OpenSpec 2.x brings in through its `skills` dependency (dev tooling only). Update `@fission-ai/openspec` once it is fixed. | low | low |
| Photo inbox leftovers (from the `photo-flow` evaluation): the photo comment in the two templates and in `pasta.yaml` / `olio.yaml` still says the import "replaces" the photo (the original is now kept); a tracked `<id>.WEBP` (uppercase) next to an inbox photo gives "two photos"; no import-level test for an ingredient photo from the inbox; the `docs/content.md` table rows are not aligned. | low | low |

### Frontend

| Idea | Impact | Urgency |
|---|---|---|
| Home chest opening in real 3D: the lid turns on the back hinge (y 300) with perspective, its front edge rising well above the dome, then stands open (up to y 45); about 0.5 s, zoom unchanged. Replaces the 2D squash, rejected twice. Needs a way to preview the motion (no browser in the agents' environment). | mid | low |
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
| Browser e2e tests (Chromium, WebKit) in CI, when the cookbook page arrives. Browsers downloaded inside the repository (git-ignored), not in `~/Library/Caches`. | mid | low |
| Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian). | low | low |
| `pr-description` skill: an agent takes the before/after screenshots it lists today (needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload. | low | low |
