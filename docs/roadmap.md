# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Difficulty |
|---|---|---|---|---|
| `split-readme` | docs | Move "Coding conventions" and "Project checks" to `docs/conventions.md`, "Content" to `docs/content.md`, "Manual steps" to `docs/manual-steps.md`, text unchanged. `README.md` keeps Description, Stack, Setup and run and an index linking each part. Update the specs that cite `README.md` (17; "manual step in `README.md`" becomes "manual step in `docs/manual-steps.md`") and the tests `src/project.test.ts`, `src/ci.test.ts`, `src/pr-template.test.ts`. Process docs are out of scope (a process session follows). | — | medium |
| `trim-manual-steps` | docs | Trim `docs/manual-steps.md` to about half (~280 → ~140 lines): drop steps fully covered by automated tests, text repeating the specs and filler; keep what only a person can judge (animations, look, touch feel) and infrastructure steps that cannot be automated (first CI PR, PWA install). Also fix the back-button sentence on the site-name line (today `README.md:15`) that repeats "Every page except the home also has…". | `split-readme` | medium |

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
| Letters of the chest-opening transition in the schedario divider colour. The human redraws the transition images (`src/lib/assets/home/`); check whether any code change is needed. | low | low |
| Check by hand the shopping list sheet with a long list (it scrolls inside the sheet, rows stay on the rules) once a recipe with groups has many ingredients: today's recipes only give short lists. | low | low |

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
| Process session right after `split-readme`: point each role to its file (`AGENTS.md`, `docs/agents/*.md`, `evaluator-verify` skill) instead of `README.md` sections ("Content" → `docs/content.md`, conventions and project checks → `docs/conventions.md`). | high | high |
| Process docs still put photos in git-ignored `data/photos/` (`docs/agents/orchestrator.md` §7, `pr-description` skill's `PHOTOS_PATH`): align them with `photos-in-content` (photos in `content/photos/`, in git) in a process session. | mid | mid |
| Chef (`docs/agents/chef.md`, Rules): "Photos are not in git: never add them" contradicts [ADR 0004](adr/0004-photos-in-git.md) (photos in git): align it in a process session. | mid | mid |
| Agents (process docs): where safe, such as reading and searching, use the agent tools (Read, Grep), not shell commands (`awk`, chained `grep`, variable assignments): those often stop for the human's manual approval. | mid | mid |
| Agent cost: reduce tool calls per turn (each call re-reads the whole context, so cost grows with calls times context size). Session `20261219-1915`: the photos-in-content Generator (Haiku, xhigh, 2 turns, ~200 tool calls) used 30.6M tokens, about 46% of the session. Ideas: split large changes into shorter turns, fewer repeated reads, less command output in context. Check the model and reasoning policy in `docs/agents/orchestrator.md` too. | mid | mid |
| Orchestrator (process docs): at the end of every session, give the human, in order and in separate blocks, the commands to push `develop`, delete the local branches, clean up (worktrees etc.) and delete the remote branches. | mid | mid |
| Browser e2e tests (Chromium, WebKit) in CI, when the cookbook page arrives. Browsers downloaded inside the repository (git-ignored), not in `~/Library/Caches`. | mid | low |
| Terminal command that guides the human through writing a recipe or an ingredient, one field at a time with hints, then runs the content check. | mid | low |
| Content check (`content:check`) run as a periodic test. | low | low |
| Review all ADRs in `docs/adr/`: only correct, needed text stays (no outdated points, no references to text another ADR replaced). | low | low |
| Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian). | low | low |
| `pr-description` skill: an agent takes the before/after screenshots it lists today (needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload. | low | low |
