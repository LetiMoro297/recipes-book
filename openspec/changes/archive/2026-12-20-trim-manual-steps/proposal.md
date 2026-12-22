## Why

`docs/manual-steps.md` has grown to about 280 lines. Many steps repeat the scenarios of the specs or check what an automated test already covers, so a person doing the manual pass reads far more than they need. The back-button sentence on the site-name line of `README.md` repeats "Every page except the home also has…".

## What Changes

- Trim `docs/manual-steps.md` to about 140 lines. Keep what only a person can judge (look, colours, animations, touch and keyboard feel, browser behaviour) and the infrastructure steps no test can run (service worker, PWA install, site command, git hooks in a throw-away clone, first CI PR). Drop steps that an automated test fully covers, and shorten the rest: say what to judge, not the numbers and sequences the spec scenario already holds.
- Every spec scenario that cites a manual step keeps a step to cite: no step is dropped if a spec points to it.
- Use `##` headings under the `#` title (today they jump to `###`), and link "Setup and run" (`../README.md#setup-and-run`) and `conventions.md` in the fresh-clone step.
- `README.md`: say once that every page except the home has the site name and the back button.
- `src/project.test.ts`: look for `## Git hooks`.
- Spec `dev-environment`: the "Moved sections" scenario no longer says the text is unchanged; new requirement that the manual steps stay lean.

## Out of scope

- Process documents (`AGENTS.md`, `docs/agents/`, `.claude/`, skills).
- Any code or behaviour change; adding or changing automated tests (other than the one heading string).
- Rewording the specs' manual-step references.

## Dependencies

`split-readme` (merged and archived).

## Impact

`docs/manual-steps.md`, `README.md`, `src/project.test.ts`, spec `dev-environment`. No runtime behaviour change.
