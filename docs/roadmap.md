# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Easy |
|---|---|---|---|---|
| `readme-hooks-cleanup` | docs | README manual step "Git hooks": the cleanup also removes the worktree `$TMPDIR/hooks-check-wt` created by the "Fresh worktree" bullet, so no temporary directory is left behind. | — | yes |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them.

- Share the app with friends through Tailscale (private network, HTTPS).
- Browser e2e tests (Chromium, WebKit) in CI, when the cookbook page arrives. Browsers downloaded inside the repository (git-ignored), not in `~/Library/Caches`.
- Cookbook page: recipe cards seen from above with index tabs, sorted A–Z, to flip through; replaces the provisional home.
- Separate pages: home, recipes list, ingredients list.
- Animations, e.g. a card that flips when a recipe or an ingredient is opened.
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
- Process session, after `pr-template`: a skill that drafts the text of a given PR in chat following the template (no `gh pr edit`), adding images or other media when useful (e.g. screenshots of changed pages; needs a browser, see the browser e2e idea), saved in a git-ignored folder for the human to upload.
- Host the site on Cloudflare (Pages).
- `npm audit` findings (4 moderate, 2 critical on 2026-12-09: `cross-spawn`, `esbuild`, `drizzle-kit` dependencies): analyse them and update the dependencies.
- An easy task command that starts the site and opens the server on Chronos.
