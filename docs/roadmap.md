# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Difficulty |
|---|---|---|---|---|
| `fix-flaky-migrate-test` | fix | `src/lib/server/db/migrate.test.ts` ("creates a table added to a schema…") hits the 5 s timeout under full-suite load (CPU contention; ~2 s alone). Call `node_modules/.bin/drizzle-kit` directly instead of `npx`, and give this test a longer timeout (30 s); same fix for `schema.test.ts` ("generate creates no file"). Also align `src/pr-template.test.ts` and the `pr-template` spec with the current `.github/pull_request_template.md` (changed in 3c76cce without them; 7 tests fail on `develop`). | — | easy |
| `photos-in-content` | feat | Photos move from git-ignored `data/photos/` to tracked `content/photos/` (they are the only data without a backup; the database stays out of git, rebuilt by the import). `content:import` shrinks every photo automatically: applies the EXIF orientation, strips all metadata (GPS), converts to WebP quality 80, longest side at most 1200 px, replacing the file in place; a photo still over 400 KB after that fails the import. Move the 3 existing photos; update docs. Site serves these files directly (no second copy). | — | medium |
| `photo-layout` | feat | Recipe (4:3) and ingredient (1:1) photo centred at the top of the page. Phone: full column width. From tablet up: height at most 25vh and at most 450 px (1200 px sources stay sharp at 2×). | — | easy |
| `recipe-groups` | feat | Optional free-text groups in a recipe, all lines or none, for ingredients and for steps independently (step group names may differ from ingredient ones, e.g. "Cottura"). YAML format, validation, DB migration (e.g. nullable group column), import, templates, docs. Recipe page: ingredient groups as subheadings. Steps keep their order and continuous numbering; the group name appears in bold above a step only when it differs from the previous step's (A 1 2, B 3, A 4). The same ingredient may appear in several groups. | — | hard |
| `shopping-list` | feat | Only in recipes with ingredient groups: a "🛒 Lista della spesa" button on the right opens a sheet drawn in the site (not an image): ruled lines, punched holes on the left, torn right edge (human's reference: squared paper, but lines wanted). Closes with ✕, Esc or a click outside. Aggregated list at the selected servings: same ingredient and unit summed (2 uova + 1 uovo = 3 uova; a yolk is written as `uova` with a note); different units joined ("50 g + un cucchiaio"); an ingredient without quantity listed once. | `recipe-groups` | medium |
| `shorten-spec-requirements` | docs | Every requirement in `openspec/specs/` under 500 characters (57 of 133 over today, up to 2163) until `openspec validate --all --strict` passes. Move examples and edge cases into scenarios or split requirements; lose no information. Runs last, after the other changes have synced their specs. | all the above | medium |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them. Impact and urgency: low, mid, high. Each section is sorted by
urgency, then impact.

### Bugs

| Idea | Impact | Urgency |
|---|---|---|
| Import: report a duplicate ingredient name even when one of the files has other errors. | low | low |
| Update `drizzle-kit` to 1.0 once stable: it drops `@esbuild-kit`, which brings the old `esbuild` flagged by `npm audit` (4 moderate; dev tooling only, its dev server is never started). | low | low |
| `npm audit`: 3 high on `tar`, which OpenSpec 2.x brings in through its `skills` dependency (dev tooling only). Update `@fission-ai/openspec` once it is fixed. | low | low |

### Frontend

| Idea | Impact | Urgency |
|---|---|---|
| Home chest opening in real 3D: the lid turns on the back hinge (y 300) with perspective, its front edge rising well above the dome, then stands open (up to y 45); about 0.5 s, zoom unchanged. Replaces the 2D squash, rejected twice. Needs a way to preview the motion (no browser in the agents' environment). | mid | low |
| Specify again, with a test, what `adr-0003-trim` left without one: the centred content column on desktop (other requirements name it) and the viewport meta tag in `src/app.html` / `src/error.html`; no 360 px guarantees. | low | low |
| Inside of the `/schedario` box (and of the home zoom's top view) in the floral paper of the open lid, as a small repeating image, instead of plain cream. | low | low |
| Rethink the home title in a font the human chooses (open licence, saved in the repository), possibly for other text too: one colour for both words, no dashed border, no dashed rectangular frame. | low | low |

### Features

| Idea | Impact | Urgency |
|---|---|---|
| Add recipes from the site, guided by questions. | high | low |
| Share the app with friends through Tailscale (private network, HTTPS). | mid | low |
| Host the site on Cloudflare (Pages). | mid | low |
| Nutritional values of ingredients (e.g. kcal per 100 g). | low | low |
| Site in Italian or English, with automatic translation of the content. | low | low |

### Tooling

| Idea | Impact | Urgency |
|---|---|---|
| Process docs still put photos in git-ignored `data/photos/` (`docs/agents/orchestrator.md` §7, `pr-description` skill's `PHOTOS_PATH`): align them with `photos-in-content` (photos in `content/photos/`, in git) in a process session. | mid | mid |
| Browser e2e tests (Chromium, WebKit) in CI, when the cookbook page arrives. Browsers downloaded inside the repository (git-ignored), not in `~/Library/Caches`. | mid | low |
| Terminal command that guides the human through writing a recipe or an ingredient, one field at a time with hints, then runs the content check. | mid | low |
| Content check (`content:check`) run as a periodic test. | low | low |
| Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian). | low | low |
| `pr-description` skill: an agent takes the before/after screenshots it lists today (needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload. | low | low |
| Keep `README.md` essential, manual steps included (today about 270 of its 430 lines). Also: the back-button sentence at `README.md:15` sits on the site-name line and repeats "Every page except the home also has…". | low | low |
