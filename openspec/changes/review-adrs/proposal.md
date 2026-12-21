## Why

ADRs 0001–0003 keep the decision and its reason; the details live in the specs and docs. A review against the main specs, `docs/` and `README.md` found a few implementation details restated in the ADRs and one point stated as certain that the roadmap only lists as an idea. Only that wording changes.

## What Changes

- `docs/adr/0002-content-as-yaml-files-in-git.md`: the context no longer says the site "will" add recipes (the roadmap only lists it as an idea to explore); the decision drops the list of list files and the template/check details, both in `docs/content.md` and the specs.
- `docs/adr/0003-paper-cookbook-look-and-diet-colours.md`: the embroidered-title bullet drops the technical means (system font, SVG/CSS; in `cookbook-home`); the index-title bullet drops the accent-folding detail (in `content-files`); the "Date" line gets the date of this change.
- `docs/adr/0001-personal-self-hosted-single-user-pwa.md`: no edit (see "For the human").

Checked and found correct: all other points of the three ADRs, the `docs/roadmap.md` references (friends sharing, translations, the cloud database idea), the links to the ADRs from `README.md` and `docs/content.md` (files exist), and the "ADR 0003" mentions in the specs. No ADR refers to another ADR, and none to the removed 0004.

## Out of scope

- Any change of a decision or of its reason.
- Text on hosting, self-hosting or content storage (0001, and the "site will write the same files" and "source of truth" wording of 0002): not decided, see below.
- Process documents (`AGENTS.md`, `docs/agents/`, `.claude/`) and `docs/roadmap.md`.
- `docs/adr/template.md`.
- Behaviour: no delta specs.

## Dependencies

`remove-adr-0004` (merged).

## For the human

- No process document links to a specific ADR (`AGENTS.md`, `docs/agents/planner.md` and the evaluator skill only mention `docs/adr/`): nothing to pass on.
- **ADR 0001, hosting.** The title, the first decision bullet ("runs on the owner's own PC, self-hosted, as a Node server. No cloud hosting") and the consequence "the data is a local file" would need a change if the content moves to a cloud database (`docs/roadmap.md`, long term). Not touched. Recommendation: wait for that decision, then supersede 0001 with a new ADR.
- **ADR 0002, storage.** Its title and decision ("YAML files in git are the source of truth"; "when the site adds recipes, it will write the same files") would be replaced by the same cloud database decision (the roadmap already says it needs "a change to ADR 0002"). Not touched. Recommendation: same as above.
- **ADR 0001, "Node server".** A technical detail the spec `app-runtime` already states. I left it because it sits in the hosting sentence; say if it may be dropped now.

## Impact

`docs/adr/0002-content-as-yaml-files-in-git.md`, `docs/adr/0003-paper-cookbook-look-and-diet-colours.md`. No runtime behaviour change.
