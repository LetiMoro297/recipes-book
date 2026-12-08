# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on |
|---|---|---|---|
| `add-recipe-page` | feat | Recipe page: photo, course, diet derived from ingredients, difficulty icons, times, source, allergens, ingredients linked to their pages, servings with −/+ and rescaled quantities, tools, steps, notes; optional unit plurals in `units.yaml` | `add-site-theme`, `add-ingredient-page` |
| `polish-pages` | feat | Ingredient available all year: whole month strip highlighted instead of "Tutto l'anno"; empty space at the bottom of every page; "back" link on the recipe and ingredient pages | `add-recipe-page` |

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them.

- Share the app with friends through Tailscale (private network, HTTPS).
- CI pipeline running the browser e2e tests (Chromium, WebKit).
- E2e tests always use port 4179: checks running in parallel worktrees can collide.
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
- Git hooks: husky + lint-staged (Prettier, ESLint on staged files) on `pre-commit`, commitlint (Conventional Commits) on `commit-msg`. With dependencies missing (fresh worktree), a hook fails telling to run `npm ci`.
- CI (GitHub Actions) on PRs to `master`: all project checks, `openspec validate --all --strict`, commitlint on the PR commits, `npm audit` as a warning only. Dependabot: alerts only, enabled by the human in the GitHub settings, no config file.
- Templates for the PR texts (`develop` → `master`).
- Process: split the explore session from the work organisation, so that explore runs on Opus and the rest (orchestration, agents) on Sonnet, to reduce usage.
