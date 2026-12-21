## Iteration 1 — 2026-12-21 — FAIL

### Alignment
- The proposal, design and tasks agree with each other. The change has no delta specs, and `specs` is skipped in `openspec status`, as expected for a docs-only change.
- Every ADR rule appears in the main specs:
  - Photos in git in `content/photos/`: `content-files` spec.md:220.
  - Inbox `data/photos/`: `content-files` spec.md:250.
  - 1200 px, WebP quality 80, no metadata, original replaced, 400 000 bytes: `content-import` spec.md:100 and :127.
- The design says "No other ADR, `README.md` or spec links to it; process documents do not either". That holds for those files. The design never searched `src/`, and `src/` still cites the ADR (see finding 1).
- `docs/roadmap.md:14-15` still links to the ADR. The proposal assigns that to the Orchestrator, so it is out of scope for this change.

### Checks run
| Command | Result |
|---|---|
| `openspec validate remove-adr-0004 --strict` | valid |
| `npm run format:check` | pass |
| `npm run lint` | 0 errors, 0 warnings |
| `npm run check` | no errors in the output tail (it shows nothing beyond the lint summary) |
| `npm run test:unit` | 45 files, 520 tests passed |
| `grep -rn "0004\|photos-in-git" docs README.md openspec/specs AGENTS.md .claude openspec/config.yaml` | only `docs/roadmap.md:14-15` (out of scope) |
| e2e | not run: the change has no scenarios |

### Completeness
Tasks: 3/3. Requirements: 0/0, because there are no delta specs. Each task is done:
- Task 1.1: `docs/adr/0004-photos-in-git.md` is deleted.
- Task 1.2: `docs/content.md:31` no longer links the ADR. The sentence now reads "…in git: longest side at most 1200 px, …" and still makes sense.
- Task 1.3: the grep result matches what the task expects, and formatting passes.

### Scenarios
None. No behaviour changed and there are no delta specs. The main-spec requirements for photos are untouched (`git diff --stat`: only the ADR, `docs/content.md` and the change folder).

### Quality
- The diff is minimal: the ADR deletion, one docs edit and the change artifacts.
- The remaining ADRs (0001, 0002, 0003 and the template) are untouched.
- `git status` is clean.
- Mentions of the ADR in `openspec/changes/archive/` are historical records, so they are fine.
- The sentence in `docs/content.md:31-32` now runs long, but Prettier accepts it.

### Blocking findings
1. [quality] `src/lib/server/content/shrink-photos.ts:8`
   - What happens: the comment `/** The form every photo takes in the import (ADR 0004). */` cites the ADR this change deletes, so the reference now points to a file that doesn't exist.
   - What is expected: no reference to a deleted ADR remains in the repository outside historical archives and `docs/roadmap.md`. The ADR's rules live in the specs, so cite or drop it, for example "(see the `content-import` spec)". The change's own search stopped at docs, specs and process files and never covered `src/`.
   - How to reproduce: `grep -rIn "ADR 0004" src`.
   - Scope: `src/` is not in the proposal's Impact list, so the Planner and Generator need to widen the scope to include this one comment.

### Non-blocking notes
- The task 1.3 grep should also have covered `src/` and `e2e/`. Adding that would have caught finding 1.
- `docs/roadmap.md:14-15` still links `adr/0004-photos-in-git.md`. The Orchestrator should remove or update those rows when it integrates the change, or the link will be dead.
