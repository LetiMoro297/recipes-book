# Roadmap

Maintained by the Orchestrator on the session branch (see
`docs/agents/orchestrator.md`, §4.1, §4.2 and §4.7).

## Changes

Agreed with the human and not yet integrated into the session branch.

| Change | Type | Scope | Depends on |
|---|---|---|---|

## Ideas

Postponed by the human, not yet explored. The human decides to explore or
discard them.

- Share the app with friends through Tailscale (private network, HTTPS).
- CI pipeline running the browser e2e tests (Chromium, WebKit).
- E2e tests always use port 4179: checks running in parallel worktrees can collide.
- Recipe and ingredient cards on the site: dish photo on top, then the details; difficulty as icons; origin with Italy first, at most 3 countries then "and others".
- Nutritional values of ingredients (e.g. kcal per 100 g).
- Automatic resizing of photos.
- Ingredient groups in a recipe ("For the dough:", "For the cream:").
- Backup of the photos in `data/photos/` and of the database.
- Site in Italian or English, with automatic translation of the content.
- Add recipes from the site, guided by questions.
- Content check (`content:check`) run as a periodic test.
- Process: how the human adds content files (recipes, ingredients) to git without a full change.
- Process: fewer approval prompts for agents (safe in-worktree commands such as cleaning test temp dirs blocked by auto mode).
- Process: the Orchestrator decides small spec corrections whose answer is obvious from the agreed context, without escalating to the human.
- Process: agent child threads always shown in bb in the same section as the Recipes threads.
- Import: report a duplicate ingredient name even when one of the files has other errors.
- Process: agents keep temporary files inside the repository, never in `$TMPDIR`.
- Templates: make clear which values are fixed English codes (cost, diet, allergens, ids) and which are free Italian text (e.g. comments in Italian).
