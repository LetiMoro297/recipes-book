## Why

A process session replaced the "Sessions" section of `.github/pull_request_template.md` with topic sections (Features, Fixes, Content, Tooling & CI, Documentation, Process), filled by the `/pr-description` skill, and added a header comment pointing to it. The `pr-template` spec and `src/pr-template.test.ts` still describe the old "Sessions" + "Checklist" template, so `npm run test:unit` fails 2 tests and CI fails on the PR `develop` → `master`.

## What Changes

- `pr-template` spec: the "Pull request template" requirement is replaced by "Pull request template sections", whose scenarios describe the current template (header comment, six topic sections, "Checklist"). See design D0.
- `src/pr-template.test.ts`: tests match the updated scenarios.
- The template itself does not change.
- No new runtime dependency.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `pr-template`: the template's sections are the topic sections and "Checklist", with a header comment pointing to `/pr-description`.

## Dependencies

None.

## Out of scope

- `.github/pull_request_template.md` (already correct).
- The `pr-description` skill and anything else under `.claude/`.
- Process documents (`AGENTS.md`, `docs/agents/`).
- The "Template documented" requirement and its `README.md` line: still true, unchanged.

## Impact

- `openspec/specs/pr-template/spec.md` (on archive).
- `src/pr-template.test.ts`.
