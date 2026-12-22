## 1. ADRs

- [x] 1.1 `docs/adr/0002-content-as-yaml-files-in-git.md`: remove "Photos are optional and heavy." from the context, the bullet "**Photos are not in git**…" from the decision and the bullet "Photos are not versioned or backed up by git…" from the consequences. Change nothing else; no "superseded" mark. Check with `grep -in photo docs/adr/0002-*.md` (no match) and read the ADR once: context, decision and consequences still read well and agree with each other.
- [x] 1.2 `docs/adr/0004-photos-in-git.md`: in the context keep the sentence "Photos were the only data without a backup: they sat in a git-ignored folder, and losing it meant losing them for good" and drop only the link "([ADR 0002](0002-content-as-yaml-files-in-git.md))" after it; remove the consequence "Replaces the photos point of ADR 0002; the rest of ADR 0002 … stays in force." Change nothing else. Check with `grep -n 0002 docs/adr/0004-*.md` (no match) and read the ADR once: it still reads well.
- [x] 1.3 Run the local checks (`npm run format:check` and the others of `README.md`, "Project checks"): they pass.

## 2. Specs

The delta specs in `specs/` are the whole work on the specs: do not edit the main specs by hand, the archive syncs them.

- [x] 2.1 `openspec validate shorten-spec-requirements --strict` passes. No requirement of a delta is longer than 500 characters (the validator reports it).
- [x] 2.2 Sync dry run, in a temporary copy so the repository stays untouched: copy `openspec/` into a new directory under `$TMPDIR`, run `openspec archive shorten-spec-requirements --yes` there, then `openspec validate --all --strict` in that directory: 24 passed and no issue (no "very long" message). Delete the copy.
- [x] 2.3 Information check on the same copy, for each of the 20 specs: every scenario title of the old spec is in the new one; every backtick string, double-quoted string and number of the old text is in the new text (compare per spec, quotes and backticks within one line). The only strings allowed to be missing are the quoted names of removed requirements, replaced as in the table of `design.md` ("How the text was split"): "Closes the open card", "Opening and closing the card", "Card animation", "Recipe index key", "Ingredient file", "Box drawing", "YAML and field checks", "Card index appearance", "Opening the box", "Ingredients", "Site header and identity". No requirement of the new specs quotes a name that no longer exists (compare every `"…"` with the requirement names). Use a script kept in `$TMPDIR`, not committed.
- [x] 2.4 Read the 11 new scenarios (listed in `design.md`) against the code and the existing tests: each states behaviour that already exists. If one does not match, or no test or README manual step covers it, do not change code or tests: report it to the Orchestrator in the hand-over.
- [x] 2.5 Run the local checks again; they pass.
