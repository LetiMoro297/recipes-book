# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Easy |
|---|---|---|---|---|
| `recipe-index-title` | feat | Optional recipe field `index_title` (YAML, template, import, database): must be a part of the title; the index key (`index_title`, else the title) must start with a letter A–Z, accents folded to the base letter | — | yes |
| `card-index` | feat | `/schedario`: a divider for each letter A–Z (empty ones too), recipe tabs coloured by diet with the index part in bold, normal scroll; card extracted at `/schedario#<id>` over the box, without animation; recipe page link "← Scheda ricetta"; ADR 0003 updated | `recipe-index-title` | no |
| `card-box-home` | feat | New home: embroidered pastel title, SVG box that opens and zooms into `/schedario`; removes the provisional home | `card-index` | no |
| `card-extract-animation` | feat | Animation of the card pulled out of and put back into the box; none under reduced motion | `card-index` | no |
| `side-drawer` | feat | Left drawer opened by ☰ on every page: "Ricette" (`/schedario`), "Ingredienti" (new `/ingredienti` alphabetical list) | `card-index` | no |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them.

- Share the app with friends through Tailscale (private network, HTTPS).
- Browser e2e tests (Chromium, WebKit) in CI, when the cookbook page arrives. Browsers downloaded inside the repository (git-ignored), not in `~/Library/Caches`.
- Nutritional values of ingredients (e.g. kcal per 100 g).
- Automatic resizing of photos (needed: the photos are much heavier than the pages need).
- Ingredient groups in a recipe ("For the dough:", "For the cream:").
- Backup of the photos in `data/photos/` and of the database.
- Site in Italian or English, with automatic translation of the content.
- Add recipes from the site, guided by questions.
- Content check (`content:check`) run as a periodic test.
- Import: report a duplicate ingredient name even when one of the files has other errors.
- Terminal command that guides the human through writing a recipe or an ingredient, one field at a time with hints, then runs the content check.
- Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian).
- `pr-description` skill: add images or other media when useful (e.g. screenshots of changed pages; needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload.
- Host the site on Cloudflare (Pages).
- `npm audit` findings (4 moderate, 2 critical on 2026-12-09: `cross-spawn`, `esbuild`, `drizzle-kit` dependencies): analyse them and update the dependencies.
- An easy task command that starts the site and opens the server on Chronos.
