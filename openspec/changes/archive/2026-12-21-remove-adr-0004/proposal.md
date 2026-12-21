## Why

ADR 0004 ("Photos in git, shrunk at import") records a decision that `photo-flow` already wrote into the main specs (`content-files`, `content-import`) and `docs/content.md`. The ADR is redundant, so it goes.

## What Changes

- Remove `docs/adr/0004-photos-in-git.md`.
- `docs/content.md`: drop the link to the ADR; the sentence stays as it is.

## Out of scope

- Process documents (`AGENTS.md`, `docs/agents/`, `.claude/`).
- `docs/roadmap.md` (the Orchestrator removes the rows).
- The other ADRs (change `review-adrs`).
- Any behaviour change: no delta specs.

## Dependencies

`photo-flow` (merged and archived).

## For the human

- No process document links to ADR 0004: nothing to pass on.
- The ADR's reasons (photos had no backup or history while git-ignored; phone photos are heavy and carry GPS, so shrinking keeps the repository small and free of private data) are **deliberately dropped**: the human decided they are not written anywhere else. The rules themselves stay in the specs.

## Impact

`docs/adr/0004-photos-in-git.md`, `docs/content.md`, `src/lib/server/content/shrink-photos.ts` (comment only). No runtime behaviour change.
