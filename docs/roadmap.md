# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Easy |
|---|---|---|---|---|
| `site-command` | feat | `npm run site [browser]`: migrations and content import (errors reported, starts with the previous data), build, start, then opens the site in the given browser (default Chrome; missing or unknown → warning and the system default browser) once the server answers. `npm run dev` also runs migrations and content import first, with the same error rule. README updated. | — | no |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| Import: report a duplicate ingredient name even when one of the files has other errors. | low | low |
| Update `drizzle-kit` to 1.0 once stable: it drops `@esbuild-kit`, which brings the old `esbuild` flagged by `npm audit` (4 moderate; dev tooling only, its dev server is never started). | low | low |
| Update `@fission-ai/openspec` to 2.x, in a process session (it regenerates the skills in `.claude/`): fixes `cross-spawn` flagged by `npm audit` (2 critical; Windows only). | low | low |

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
| Content check (`content:check`) run as a periodic test. | low | low |
| Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian). | low | low |
| `pr-description` skill: add images or other media when useful (e.g. screenshots of changed pages; needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload. | low | low |
