## Why

Invalid content in `content/` is only a warning in `data:update` (dev, start, site), so a PR can reach `master` with recipes that fail the import. CI must fail the PR instead.

## What Changes

- New job `content` in `.github/workflows/ci.yml`: after `npm ci`, runs `npm run db:migrate` then `npm run content:import` with `DATABASE_PATH` pointing to a temporary file of the runner. Invalid content fails the PR.
- `docs/conventions.md` and `docs/manual-steps.md` name the new check and job.
- `ci-checks` spec: new requirement, two requirements updated (job list, documentation).

## Out of scope

- Making local `data:update` fail on invalid content: it keeps warning only.
- Any other CI step; any unit test.

## Dependencies

None.

## Impact

`.github/workflows/ci.yml`, `docs/conventions.md`, `docs/manual-steps.md`, `openspec/specs/ci-checks`. The README does not list the CI checks: unchanged.
