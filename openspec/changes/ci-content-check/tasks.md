## 1. Workflow

- [x] 1.1 Add the job `content` to `.github/workflows/ci.yml` (`timeout-minutes: 10`, checkout, setup-node with `.nvmrc`, `npm ci`, `env: DATABASE_PATH: ${{ runner.temp }}/content.db`, steps `npm run db:migrate` and `npm run content:import`, no `continue-on-error`).

## 2. Documentation

- [x] 2.1 `docs/conventions.md`, "Project checks": add the content import (migrate + import on a temporary database) to what CI runs and fails the PR on.
- [x] 2.2 `docs/manual-steps.md`, "CI (first PR)": add `content` to the jobs listed.

## 3. Verification (GitHub is not run)

- [ ] 3.1 Review the YAML against the `ci-checks` scenarios (trigger, permissions, `timeout-minutes`, no `secrets.`, only official actions, `npm ci` first, no `continue-on-error`).
- [ ] 3.2 Run the same commands locally with a temporary database: `DATABASE_PATH="$TMPDIR/content.db" npm run db:migrate && DATABASE_PATH="$TMPDIR/content.db" npm run content:import` exits 0; delete the file afterwards. Confirm `data/recipes.db` is untouched.
- [ ] 3.3 Run the import locally on invalid content (a temporary copy or edit of a recipe, reverted) and confirm a non-zero exit.
- [ ] 3.4 Run `npm run lint`, `npm run format:check`, `npx openspec validate --all --strict`.
