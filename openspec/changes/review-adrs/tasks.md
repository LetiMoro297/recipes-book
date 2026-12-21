## 1. ADR 0002

- [ ] 1.1 `docs/adr/0002-content-as-yaml-files-in-git.md`, Context: replace "Later the site will add recipes through guided questions." with "Adding recipes from the site, through guided questions, is only an idea for later (see `docs/roadmap.md`)."
- [ ] 1.2 Same file, Decision, first bullet: drop the parenthesis "(ingredient categories, courses, tools, units)": keep "Recipes, ingredients and the extensible lists are **YAML files committed in git**, in Italian: ...". Leave the rest of the bullet as it is.
- [ ] 1.3 Same file, Decision, second bullet: replace it with "- One format for both ways of adding content: the files are written by hand and checked by the import, and when the site adds recipes it will write the same files." (the "will write" part stays: it is the decision, see `proposal.md`).

## 2. ADR 0003

- [ ] 2.1 `docs/adr/0003-paper-cookbook-look-and-diet-colours.md`, "Embroidered title" bullet: replace with "- **Embroidered title**: the site title looks embroidered."
- [ ] 2.2 Same file, "Index title" bullet: remove "(`À` → `A`)" and the words "once accents are folded"; the sentence becomes "The key must start with a letter A–Z; numbers are written in words ("Quattro formaggi"), so there is no "#" divider."
- [ ] 2.3 Same file, header: Date becomes "2026-12-08, updated 2026-12-10, 2026-12-15, 2026-12-21"; Change becomes "add-site-theme, updated by card-index, adr-0003-trim, review-adrs".

## 3. Check

- [ ] 3.1 `grep -rIn "adr/000" README.md docs openspec/specs` shows only links to files that exist; run the local checks (formatting) and confirm `git diff --stat` touches only the two ADR files.
