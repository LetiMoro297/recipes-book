# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Easy |
|---|---|---|---|---|
| `adr-0003-trim` | docs | ADR 0003: remove "No outside resources" and "Phone first, scaling up to desktop". | — | yes |
| `home-box-drawing` | feat | Home recipe box as three PNG layers (box, closed lid, open lid) at fixed geometry, with placeholders the human replaces with the final drawings; the lid opens in 2D on the hinge, then the zoom into the opening; hover darkens the whole image. | — | no |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| One command updates the local site (migrations, content import) and starts it; `npm run dev` does the same. Today `npm run dev` does neither: after a pull `/schedario` fails with error 500 (missing `index_title` column) and ingredient photos show the placeholder (not imported). | high | high |
| `npm audit` findings (4 moderate, 2 critical on 2026-12-09: `cross-spawn`, `esbuild`, `drizzle-kit` dependencies): analyse them and update the dependencies. | mid | mid |
| Flaky unit test: `src/lib/server/db/migrate.test.ts` ("creates a table added to a schema…") sometimes hits the 5 s timeout when the full suite runs (seen twice on 2026-12-15); alone it passes. | low | mid |
| Import: report a duplicate ingredient name even when one of the files has other errors. | low | low |

### Frontend

| Idea | Impact | Urgency |
|---|---|---|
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
| An easy task command that starts the site and opens the server. | mid | low |
| Content check (`content:check`) run as a periodic test. | low | low |
| Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian). | low | low |
| `pr-description` skill: add images or other media when useful (e.g. screenshots of changed pages; needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload. | low | low |
