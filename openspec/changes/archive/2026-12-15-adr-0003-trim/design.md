## Context

The change is a trim: two decisions leave ADR 0003 and every statement that follows from them leaves the docs, the specs and the tests. The product behaves exactly as before.

## Decisions

- **The ADR is edited, not superseded.** The human asked for it, and ADR 0003 was already edited once (`updated by card-index`). A new ADR would only record "we no longer decide this". The date line becomes `2026-12-08, updated 2026-12-10, 2026-12-15` and the change line `add-site-theme, updated by card-index, adr-0003-trim`.
- **The ADR's Context and Consequences follow the decisions.** The sentences about browsing on a phone and about the offline PWA only gave the reasons for the two decisions; the Consequence "The fonts depend on what the device has" only followed from "system fonts only". All three go. The "Embroidered title" bullet stays as it is: "a system font … (no font file)" is a decision about the title, not the removed rule.
- **What counts as "depends on".** A spec clause or a test depends on the removed decisions if it requires: system fonts only, nothing from another origin, mobile first or a layout readable at 360 pixels with no horizontal scrolling, or a limited-width centred column on wide screens. These go. A scenario that opens a page at 360 and 1280 pixels to check something else (photo crop, back link, short and long pages) only uses the widths as test conditions: it stays.
- **What stays from the home.** `cookbook-home` keeps "no image file, no `data:` URL, no `@font-face`": they belong to the embroidered title and the box drawing, not to the removed rule. Only the origin check goes.
- **Delta specs.** OpenSpec replaces a modified requirement as a whole and refuses a `MODIFIED` block that omits a scenario the current spec has. So a requirement that only loses clauses is `MODIFIED` with its full text; one that also loses scenarios is `REMOVED` and re-added (`ADDED`) under a new name with the remaining text. Only the "Phone (manual)" scenario of "Card animation" keeps its name: the 360 px width is there the condition for a card taller than the screen, so only its "no horizontal scrolling" clause goes. `site-layout`'s "Mobile first, no outside resources" is `REMOVED`. The `Purpose` line of `site-layout` also names "mobile first, no outside resources": the archive sync does not touch it, so a task edits it by hand.
- **Tests.** The tests that checked only the removed rules are deleted, with any helper left unused by that (lint fails on unused code). The home e2e test keeps its `@font-face`, no-image and no-`data:` checks.
- **No behaviour change.** No production code line changes; `src/app.css` loses one comment. The viewport meta tag stays: removing it would change how phones render the site.

## Risks

- A spec sentence quoting the removed rules in a form the grep missed. Mitigation: the last task greps the docs, specs, tests and README for the removed phrases.
