## Iteration 1 — 2026-12-21 — PASS

### Alignment
- The three artifacts agree. `proposal.md` and `design.md` match the tasks and the diff, and `specs` is skipped on purpose (documentation only).
- Each dropped detail is still stated where `design.md` says it is:
  - Accent folding is in `openspec/specs/content-files/spec.md:206`.
  - The system font and SVG/CSS stitch effect are in `openspec/specs/cookbook-home/spec.md:112`.
  - The template details are in the `content-files` "Templates" requirement.
  - The roadmap lists "Add recipes from the site, guided by questions" as an idea to explore (`docs/roadmap.md:42`).
- No decision or reason in the ADRs changed. The out-of-scope items (0001, the "will write the same files" wording of 0002, `template.md`, process documents) are untouched.
- ADR links: `README.md:12` and `docs/content.md:5` point to files that exist. `docs/roadmap.md`, which ADR 0002 now cites, exists.

### Checks run
| Command | Result |
|---|---|
| `openspec status --change review-adrs --json` | planning complete; specs skipped, 7/7 tasks |
| `openspec validate review-adrs --strict` | valid |
| `npm run format:check` | pass |
| `npm run lint` | no errors (no output) |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 520 tests passed |
| `grep -rIn "adr/000" README.md docs openspec/specs` | only the two links above, both to existing files |
| `git status --short` | clean |

I did not run e2e tests: the change touches no behaviour and has no scenarios.

### Completeness
Tasks: 7/7. Requirements: 0/0 (no delta specs).

Each task is done and matches the text in `tasks.md` exactly:
- 1.1 to 1.3: `docs/adr/0002-content-as-yaml-files-in-git.md:9,13,14`.
- 2.1 to 2.3: `docs/adr/0003-paper-cookbook-look-and-diet-colours.md:4,5,17,19`.

`git diff --stat session/20261220-2337...HEAD` touches only the two ADR files and the change artifacts under `openspec/changes/review-adrs/`.

### Scenarios
None: documentation only, no delta specs.

### Quality
The edits are minimal and the sentences read correctly. Both ADRs keep the decision and its reason, and the technical means are gone. The commit messages follow Conventional Commits.

### Blocking findings
None.

### Non-blocking notes
1. The spec for `content-files` and `cookbook-home` still names ADR 0002 and ADR 0003 as sources. The ADRs now say less than the specs, which is the intended direction.
2. The human decisions listed in `proposal.md` under "For the human" are still open: the hosting text in ADR 0001, the storage wording in ADR 0002, and whether "Node server" may be dropped from ADR 0001. They are correctly left out of this change.
