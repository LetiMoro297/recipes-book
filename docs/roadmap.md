# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on | Easy |
|---|---|---|---|---|
| `git-hooks` | chore | Committed hook scripts in `.githooks/`, activated by `npm ci` (no husky: its `core.hooksPath` breaks in fresh worktrees), lint-staged on `pre-commit` (Prettier, ESLint on staged files only), commitlint (Conventional Commits) on `commit-msg`; merge messages accepted. No type check or unit tests in hooks (the Generator and the Evaluator run them). With dependencies missing (fresh worktree), a hook fails telling to run `npm ci`. | — | yes |
| `ci-pr-checks` | chore | GitHub Actions on PRs to `master`: all project checks (`README.md`, e2e included, no browsers), `openspec validate --all --strict`, commitlint on the PR commits (config from `git-hooks`), `npm audit` as a warning only. Dependabot: alerts only, enabled by the human in the GitHub settings, no config file. | `git-hooks` | no |
| `e2e-free-port` | fix | The e2e tests pick a free port automatically at every run instead of the fixed 4179, so parallel worktrees do not collide. | — | yes |
| `pr-template` | chore | `.github/pull_request_template.md` for PRs `develop` → `master`: the sessions merged since the last PR, one line each, and a "CI green" checklist. | — | yes |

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
