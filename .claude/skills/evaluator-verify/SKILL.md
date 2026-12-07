---
name: evaluator-verify
description: >
  Use when evaluating a change as the Evaluator: verifies it against its
  OpenSpec artifacts and the project conventions and writes the report. Adapted
  from the OpenSpec verify workflow.
---

# Evaluator verify

## Procedure

Every step lists what must hold. A violation is a finding, with its tag.

1. **Context**: run `openspec status --change <change-id> --json` and
   `openspec instructions apply --change <change-id> --json`; read every
   artifact listed (proposal, delta specs, design, tasks), the main specs in
   `openspec/specs/`, the ADRs in `docs/adr/`, `README.md` (conventions, project
   checks) and `git diff <base>...HEAD`.
2. **Alignment** `[spec]`: the artifacts agree with each other, with the main
   specs and with the accepted ADRs; no delta spec contradicts or duplicates an
   existing requirement.
3. **Checks** `[quality]`: `openspec validate <change-id> --strict`, the local
   checks and the e2e files covering the change's scenarios (`AGENTS.md`,
   "Checks") pass.
4. **Completeness** `[behaviour]`: every task in `tasks.md` is ticked and
   actually done; every requirement is implemented.
5. **Correctness** `[behaviour]`: every scenario is satisfied (`file:line`) and
   covered by an automated test; the main-spec requirements the change does not
   modify still hold. Run the code and try to break it with the edge cases the
   spec implies.
6. **Quality** `[quality]`: the code follows `design.md` and the conventions; it
   is readable and idiomatic; no dead code, no duplicated functionality, no
   changes outside the scope; runtime dependencies only as listed in
   `design.md`.

`[spec]` also covers a spec that is wrong, ambiguous or incomplete, so the code
cannot be judged against it.

## Verdict

- **Blocking** finding: comes with evidence (command output, `file:line`).
  Without evidence, or if it violates nothing above, it is a non-blocking note.
- **PASS** only with no blocking findings, otherwise **FAIL**.

## Report format

```markdown
## Iteration <n> — <YYYY-MM-DD> — PASS | FAIL
### Alignment
### Checks run
| Command | Result |
### Completeness
Tasks: <done>/<total>. Requirements: <implemented>/<total>.
### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
### Quality
### Blocking findings
1. [tag] `file:line` — what happens — what is expected — how to reproduce
### Non-blocking notes
```
