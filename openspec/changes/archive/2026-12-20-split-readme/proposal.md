## Why

`README.md` has grown to about 450 lines, most of them manual steps (~280) and content rules. Everyone loads it, but each role needs only a part. Splitting it shrinks the README and lets each document be read when needed.

## What Changes

- Move "Coding conventions" and "Project checks" to `docs/conventions.md`, "Content" to `docs/content.md`, "Manual steps" to `docs/manual-steps.md`. Text unchanged, except relative links that must keep working.
- `README.md` keeps Description, Stack, Setup and run, and gains an index linking each moved part.
- Specs that cite `README.md` now cite the new file ("manual step in `README.md`" becomes "manual step in `docs/manual-steps.md`").
- Tests that read `README.md` read the new files: `src/project.test.ts`, `src/ci.test.ts`, `src/pr-template.test.ts`.

## Out of scope

- Process documents (`AGENTS.md`, `docs/agents/`, `.claude/`, skills): their stale references to README sections are accepted; a process session follows.
- Trimming the moved text (change `trim-manual-steps`).
- Any code or behaviour change.

## Dependencies

None.

## Impact

Docs, 17 main specs (delta requirements only change file names), three test files. No runtime behaviour change.
