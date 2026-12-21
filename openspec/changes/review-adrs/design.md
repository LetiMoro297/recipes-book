## Decisions

- **What an ADR keeps.** The business or customer decision and its reason (`docs/agents/planner.md`, "ADRs"; `docs/adr/template.md`). Technical means and rules already in the specs or `docs/` are removed from the ADR, not repeated.
- **Edits are wording only.** No decision or reason changes. Each edit below is traced to the place that already holds the dropped text:
  - 0002 list of list files → `docs/content.md` (path table) and spec `content-files`.
  - 0002 "commented template, checked by the import against the same rules" → `content-files` (templates) and `content-import`. The reason for "one format for both ways of adding content" stays.
  - 0002 "Later the site will add recipes" → `docs/roadmap.md` lists it as an idea to explore ("Add recipes from the site, guided by questions").
  - 0003 "system font and SVG/CSS stitch effect (no font file)" → spec `cookbook-home`, "Embroidered home title look".
  - 0003 accent folding (`À` → `A`) → spec `content-files`, "Recipe index letter". The key-starts-with-a-letter rule and its consequence (no "#" divider, numbers in words) stay: they explain the card index.
- **Hosting and content storage.** Not decided, so not edited (see `proposal.md`).
- **Links.** No dead links: the ADR files linked from `README.md` and `docs/content.md` exist; the ADRs have no links except `docs/roadmap.md`, which exists.
- **Spec delta.** None: documentation only (`skip_specs: true`). No new runtime dependency, no new ADR.
