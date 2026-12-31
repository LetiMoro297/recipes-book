# Manual steps

## Before a release

The [browser tests](conventions.md#project-checks) check part of the browser behaviour; these checks cover the rest. Run `npm run build && npm run data:update && npx vite preview`, open `http://localhost:3000` and sign in ([`google-login.md`](google-login.md)).

1. **Look**: home, card index, a recipe and an ingredient page, at 360 and 1280 px: paper cookbook, diet colours, nothing overflows.
2. **Access**: the owner makes an invite; a second Google account enters with it and has no "Gestione utenti".
3. **Menu**: it opens, closes and works from the keyboard.
4. **Home**: the box opens and lands on the card index; at once with reduced motion.
5. **Card index**: a tab opens its card; a click outside, Escape and Back close it.
6. **Ingredient card**: it opens beside a recipe card and beside a recipe page.
7. **Recipe**: the servings rescale the quantities; the shopping list opens and closes.
8. **Adding, on a phone** (on the [staging site](publishing.md#staging-site)): add a recipe with a new ingredient and a photo.
9. **Editing, on a phone** (on the staging site): "Modifica" on a recipe with a diet badge is easy to tap and nothing overflows, also at 1280 px; change an answer and the photo, then save. The same on a vegan ingredient, at 360 and 1280 px.
10. **Draft**: it survives closing the tab and resumes.
11. **Back button**: it goes up one level, and is faded while a card is open.
12. **Install**: the browser installs the app, with the chest icon, in its own window.
13. **Missing ingredient**: delete an ingredient that a recipe uses. Its page is red and readable; the recipe's tab
    and card are clearly light red, apart from the diet colours; the triangles are recognisable. Add it again.
14. **Managing the lists**, at 360 and 1280 px: as the owner, open "Gestione elenchi" and the page of a used unit with a long name, then "Unisci o elimina": nothing overflows and the rows are easy to tell apart.

## Repository

- **Migration**: after a pull or a checkout that adds a migration, run `npm run dev`: `/schedario` answers 200, not 500.
- **Caches**: after `npm ci`, `npm config get cache` points under `.cache/` (on a dedicated computer set up as in [Setup and run](../README.md#setup-and-run), to `~/.npm`), and `git status` is clean.
- **Nothing left behind**: after `npm run build` and all the project checks, `git status --porcelain` is empty.
- **Browser install**: after `npm run browsers:install`, `git status --porcelain` is empty. On a shared computer Chromium and WebKit are under `.cache/ms-playwright/`, and the user's Playwright cache (on macOS `~/Library/Caches/ms-playwright`) and temporary folder have nothing new; on a dedicated one they are in that cache.
- **Browsers missing**: rename the folder of the browsers (above) by adding `-away`: `npm run test:browser` fails asking to install them and downloads nothing. Rename it back. To install them use `npm run browsers:install`, not the command Playwright suggests, which on a shared computer installs outside the repository.
- **Other worktrees**: a copy of the project with errors in `.worktrees/other/`, then in `.claude/worktrees/other/`, makes no check fail and does not show in `git status`; delete the copies after.
- **Fresh clone**: in a clean clone, run the commands of [Setup and run](../README.md#setup-and-run) and then every check of [`conventions.md`](conventions.md#project-checks), in order; each must succeed with no extra step. On a shared computer, set `RECIPES_DEVICE=shared` first: the clone has no settings file.
- **Checks detect violations**: put each line in a temporary `src/bad.ts` in turn: `var x: any = 1; export { x };` (lint), `export  const a  =1` (format), `export const a: number = 'x';` (types). `npm run lint`, `npm run format:check` and `npm run check` must then exit non-zero, respectively. Delete the file after.
- **E2E port**: with another process listening on port 4179 (`node -e "require('net').createServer().listen(4179)"`), `npm run test:e2e -- tests/e2e/home.spec.ts` passes; stop the listener afterwards. Two worktrees running it at the same time both pass.

## Git hooks

Make every test commit in a throw-away clone, never on a real branch and never changing the shared `.git/config`: `git clone . "$TMPDIR/hooks-check"`, then `npm ci` there (it sets the clone's own `core.hooksPath`). Delete the clone and the worktree afterwards (`rm -rf "$TMPDIR/hooks-check" "$TMPDIR/hooks-check-wt"`).

- **Formatting**: a staged `src/x.ts` containing `export  const a  =1;` commits, and the committed file reads `export const a = 1;`.
- **Lint**: a staged `src/x.ts` containing `var x: any = 1; export { x };` is refused, and no commit is created.
- **Staged only**: a file with a lint error left unstaged does not block the commit of another file, and stays untouched.
- **Ignored files**: staged files under `docs/` or `tests/fixtures/content/`, and a `.md` file, commit.
- **Messages**: `git commit -m "added some hooks"` is refused; `git commit -m "feat: x"` and `git merge --no-ff <branch>` are accepted.
- **Fresh worktree**: in the clone, `git worktree add ../hooks-check-wt` (inside `$TMPDIR`); a commit there is refused with a message to run `npm ci`.
- `git stash list` in the clone is the same before and after a commit, whether it succeeds or is refused.

## CI (first PR)

On the first PR to `master`, the run shows the jobs `checks`, `openspec`, `commitlint` and `audit`. The `checks` log shows the browser tests in Chromium and WebKit, and an `npm audit` finding appears as a warning annotation, not a failure.
