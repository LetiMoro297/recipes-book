## Decision

Split "Season strip" by behaviour into "Season strip cells" (the 12 cells, initials, highlighting, accessible texts) and "Season strip label colour" (the colour and its contrast). The text and scenarios are copied word for word, each scenario in exactly one place, so nothing changes in behaviour.

The delta is REMOVED "Season strip" plus two ADDED requirements, not MODIFIED plus ADDED: `--strict` refuses a MODIFIED block that drops scenarios of the current spec, so moving the colour scenarios out of "Season strip" is impossible, and keeping them there would duplicate them. The name "Season strip" is referenced nowhere outside the spec, so removing it breaks nothing.

## Validation

The delta was applied on a copy of the repository under `$TMPDIR` (spec merged by hand, as `openspec archive` would) and `npx openspec validate --all --strict` passed there; the change itself passes `openspec validate shorten-ingredient-page-requirement --strict`.
