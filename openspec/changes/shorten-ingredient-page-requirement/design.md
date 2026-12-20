## Decision

Split "Season strip" by behaviour: the structure and accessible text of the cells stay in "Season strip"; the label colour and its contrast move to the new "Season strip label colour". OpenSpec refuses a MODIFIED block that drops scenarios, so "Season strip" keeps all its seven scenarios (the four about colour and contrast included) and the new requirement has one scenario that points to them. The text is copied word for word, so nothing changes in behaviour. MODIFIED carries the whole remaining requirement, as the archive replaces it.

## Validation

The delta was applied on a copy of the repository under `$TMPDIR` (spec merged by hand, as `openspec archive` would) and `npx openspec validate --all --strict` passed there; the change itself passes `openspec validate shorten-ingredient-page-requirement --strict`.
