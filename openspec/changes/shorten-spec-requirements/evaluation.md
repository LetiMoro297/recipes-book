# Evaluation: shorten-spec-requirements

## Iteration 1, 2026-12-20: PASS

The change passes with no blocking findings. The two ADR edits match tasks 1.1 and 1.2, and the shortened specs still pass strict validation once they are merged into the main specs, without losing any content.

### Alignment
- The proposal, design (including the old → new mapping table), tasks and delta specs agree with each other. The totals reported when archiving match the proposal: 57 removed, 166 added, 4 modified.
- No added requirement contradicts or repeats one that already exists.
- ADR 0002 no longer mentions photos, and ADR 0004 no longer refers to 0002. Both still read well. The other parts of each ADR are unchanged, and no other ADR was touched.

### Checks run
| Command | Result |
|---|---|
| `openspec validate shorten-spec-requirements --strict` | valid |
| Archive in a copy under `$TMPDIR`, then `openspec validate --all --strict` | 24 passed, 0 failed (copy deleted afterwards) |
| Script comparing the old specs with the merged copy (`$TMPDIR`) | All old scenario titles present. Quoted and backticked text all present. No reference to a removed requirement name left. 4 numbers missing, explained below |
| `grep -in photo docs/adr/0002-*.md`, `grep -n 0002 docs/adr/0004-*.md` | no match |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npx vitest run` | 45 files, 477 tests passed |
| `git status` | clean |

The 4 missing numbers (`2`, `7`, `8`, `9`) were item numbers in the old numbered list in `card-index` "Card content". That list was split into separate requirements, and the order is now stated in words in "Card parts" (`specs/card-index/spec.md:139`). Nothing is lost.

### Completeness
Tasks: 9/9. Requirements: 166 added + 4 modified, all present, with no change of behaviour. The mapping table in `design.md` matches the delta specs.

### Scenarios
This change has no code. No old scenario was dropped or reworded, apart from references updated to the new requirement names listed in `design.md`. The behaviour in the main specs that the change does not touch is unchanged.

### Quality
- Every added requirement is under 500 characters and uses SHALL or MUST.
- I read the split of the `card-index` "Card content" requirement as a sample: it keeps the full order and every rule.
- Nothing is outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. I did not check whether an automated test covers each of the 11 new scenarios. `design.md` lets this change go without adding tests, and task 2.4 hands that question to the Generator, so the Orchestrator should look for it in the Generator's hand-over.
2. After archiving, the new requirements appear after the untouched ones in each main spec, so the requirement order changes. `design.md` lists this as accepted.
