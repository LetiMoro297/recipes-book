# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Easy |
|---|---|---|---|---|

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| One command updates the local site (migrations, content import) and starts it; `npm run dev` does the same. Today `npm run dev` does neither: after a pull `/schedario` fails with error 500 (missing `index_title` column) and ingredient photos show the placeholder (not imported). | high | high |
| `npm audit` findings (4 moderate, 2 critical on 2026-12-09: `cross-spawn`, `esbuild`, `drizzle-kit` dependencies): analyse them and update the dependencies. | mid | mid |
| Import: report a duplicate ingredient name even when one of the files has other errors. | low | low |

### Frontend

| Idea | Impact | Urgency |
|---|---|---|
| ☰ button at the left edge of the screen, not of the content column; the drawer keeps opening from the screen edge. | low | mid |
| Home recipe box: a much more realistic drawing than today's stylised one. | high | low |
| Explore libraries or approaches that make the frontend (drawings, decorations, animations) easier than hand-written SVG/CSS. To settle before redoing the home title and the recipe box. | mid | low |
| ADR 0003: revisit "No outside resources" (fonts, scripts, images, stylesheets from other sites), which can be useful and in some cases safe. | mid | low |
| Rethink the home title: one colour for both words, no dashed border, no dashed rectangular frame; more elaborate shapes. | low | low |
| ADR 0003: make "Phone first, scaling up to desktop" neutral (pleasant on both phone and desktop), without recording the desktop focus. | low | low |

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
