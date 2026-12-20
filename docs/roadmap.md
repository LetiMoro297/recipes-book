# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Difficulty |
|---|---|---|---|---|
| `ci-content-check` | chore | CI step that runs `db:migrate` and `content:import` on a temporary database, so invalid content fails the PR. No unit test. | — | easy |
| `shorten-ingredient-page-requirement` | fix | Shorten requirement 11 of the `ingredient-page` spec (over 500 characters, `openspec validate --all --strict` fails, so would the CI `openspec` job) with no change of behaviour: split or tighten, move examples to scenarios. | — | easy |
| `remove-adr-0004` | docs | Remove [ADR 0004](adr/0004-photos-in-git.md) (its content is in the specs) and fix the links to it in product docs. | `photo-flow` | easy |
| `review-adrs` | docs | Review the remaining ADRs in `docs/adr/`: only correct, needed text stays (no outdated points, no references to text another ADR replaced). | `remove-adr-0004` | medium |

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
| Add recipes from the site, guided by questions. Shares one core with the terminal command (Tooling): a shared script with a single "save this recipe" function, which today writes the YAML file to disk, so a later move to the cloud changes only that function. Explore after the six changes above, in the same session. | high | low |
| Share the app with friends through Tailscale (private network, HTTPS). | mid | low |
| Host the site on Cloudflare (Pages). | mid | low |
| Long term: the cloud database (e.g. Cloudflare D1) as the single source of truth, written from the site, with a periodic one-way export to YAML in git as a backup; no local edits flowing back. Needs a new adapter, photos in object storage (R2), and a change to ADR 0002. Check the free-tier limits before deciding. | mid | low |
| Nutritional values of ingredients (e.g. kcal per 100 g). | low | low |
| Site in Italian or English, with automatic translation of the content. | low | low |

### Tooling

| Idea | Impact | Urgency |
|---|---|---|
| Browser e2e tests (Chromium, WebKit) in CI, when the cookbook page arrives. Browsers downloaded inside the repository (git-ignored), not in `~/Library/Caches`. | mid | low |
| Terminal command that guides the human through writing a recipe or an ingredient, one field at a time with hints, then runs `content:import`. Sits on the shared script of "Add recipes from the site" (Features). | mid | low |
| Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian). | low | low |
| `pr-description` skill: an agent takes the before/after screenshots it lists today (needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload. | low | low |
