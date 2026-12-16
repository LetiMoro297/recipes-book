# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Easy |
|---|---|---|---|---|
| `home-box-artwork` | feat | Replace the placeholders in `src/lib/assets/home/` with the human's final drawings (wooden chest; copied by the human from the project checkout into the change worktree), check them against the geometry of `src/lib/home-box.ts`, compress them with palette reduction (about 256 colours, dithering; still PNG 1200 × 900 with transparency, the spec updated to allow indexed colour) using `sharp` as a new dev dependency; a before/after comparison for the human before the merge (fallback: lossless compression). | — | no |
| `home-lid-hinge` | fix | Lid animation on the back hinge: the front edge of the lid rises and goes back, the top of the dome never moves down; while the closed lid withdraws, the open lid already rises from the back edge of the box (overlapping phases, the lid never disappears); one continuous motion of about 0.5 s; still 2D; the zoom is unchanged. Adds the top edge of the closed lid to the geometry. | `home-box-artwork` | no |
| `card-index-wood` | feat | The top view of the home zoom and the `/schedario` box in the colours of the wooden chest: plain wood-coloured frame, plain cream inside. | `home-box-artwork` | no |
| `app-icon-box` | feat | App icons (192, 512, maskable 512) as a very stylised closed chest, drawn by the agent as a simple SVG in the repository (chest outline, domed lid, at most one rose) and rendered to small, light PNGs with `sharp`. | `home-box-artwork` | no |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| Flaky unit test: `src/lib/server/db/migrate.test.ts` ("creates a table added to a schema…") sometimes hits the 5 s timeout when the full suite runs (seen twice on 2026-12-15); alone it passes. | low | mid |
| Import: report a duplicate ingredient name even when one of the files has other errors. | low | low |
| Update `drizzle-kit` to 1.0 once stable: it drops `@esbuild-kit`, which brings the old `esbuild` flagged by `npm audit` (4 moderate; dev tooling only, its dev server is never started). | low | low |
| Update `@fission-ai/openspec` to 2.x, in a process session (it regenerates the skills in `.claude/`): fixes `cross-spawn` flagged by `npm audit` (2 critical; Windows only). | low | low |

### Frontend

| Idea | Impact | Urgency |
|---|---|---|
| Specify again, with a test, what `adr-0003-trim` left without one: the centred content column on desktop (other requirements name it) and the viewport meta tag in `src/app.html` / `src/error.html`; no 360 px guarantees. | low | low |
| Inside of the `/schedario` box (and of the home zoom's top view) in the floral paper of the open lid, as a small repeating image, instead of plain cream. | low | low |
| Rethink the home title in a font the human chooses (open licence, saved in the repository), possibly for other text too: one colour for both words, no dashed border, no dashed rectangular frame. | low | low |

### Features

| Idea | Impact | Urgency |
|---|---|---|
| Backup of the photos in `data/photos/` and of the database. | high | mid |
| Automatic resizing of photos (needed: the photos are much heavier than the pages need). | mid | mid |
| Add recipes from the site, guided by questions. | high | low |
| Share the app with friends through Tailscale (private network, HTTPS). | mid | low |
| Host the site on Cloudflare (Pages). | mid | low |
| Ingredient groups in a recipe ("For the dough:", "For the cream:"). | mid | low |
| Nutritional values of ingredients (e.g. kcal per 100 g). | low | low |
| Site in Italian or English, with automatic translation of the content. | low | low |

### Tooling

| Idea | Impact | Urgency |
|---|---|---|
| Browser e2e tests (Chromium, WebKit) in CI, when the cookbook page arrives. Browsers downloaded inside the repository (git-ignored), not in `~/Library/Caches`. | mid | low |
| Terminal command that guides the human through writing a recipe or an ingredient, one field at a time with hints, then runs the content check. | mid | low |
| Content check (`content:check`) run as a periodic test. | low | low |
| Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian). | low | low |
| `pr-description` skill: add images or other media when useful (e.g. screenshots of changed pages; needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload. | low | low |
