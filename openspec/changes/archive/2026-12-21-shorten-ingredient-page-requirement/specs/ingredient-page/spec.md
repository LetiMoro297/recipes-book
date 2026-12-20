## REMOVED Requirements

### Requirement: Season strip
**Reason**: the text is over 500 characters (`--strict` fails). It is replaced by "Season strip cells" and "Season strip label colour", one behaviour each, with the same wording and scenarios.
**Migration**: none; no other file refers to the requirement by name.

## ADDED Requirements

### Requirement: Season strip cells
The page SHALL show a strip of the 12 months in calendar order, each cell showing the initial of its month ("G F M A M G L A S O N D"), with the months of the ingredient's season highlighted. The accessible text of each cell is the full month name from `src/lib/labels.ts` and that of a highlighted cell is the month name followed by " (di stagione)", so the season does not rely on colour.

#### Scenario: Season months
- **WHEN** the ingredient has the months 6, 7 and 8 and its page is requested
- **THEN** the HTML has 12 month cells in order, whose accessible texts are "gennaio" … "dicembre", with "giugno (di stagione)", "luglio (di stagione)" and "agosto (di stagione)" in place of the plain names of those three, and the visible initials are G F M A M G L A S O N D

#### Scenario: Months in any written order
- **WHEN** the ingredient has the months `[12, 1]`
- **THEN** the cells are still in calendar order with "gennaio (di stagione)" and "dicembre (di stagione)" highlighted

#### Scenario: Strip highlighted (manual)
- **WHEN** an ingredient without months and one with months 6 to 8 are opened
- **THEN** the first shows all 12 cells highlighted, the second only three; manual step in `docs/manual-steps.md`

### Requirement: Season strip label colour
The text of a highlighted cell of the season strip SHALL be a dark shade of the diet colour (`--accent-ink`) with a contrast of at least 4.5:1 on `--accent-soft`; that of the other cells is not.

#### Scenario: Label colour of selected months (manual)
- **WHEN** an ingredient with months 6 to 8 is opened
- **THEN** the initials G, L, A of the three selected cells are in the diet's dark accent text colour (`--accent-ink`), while the other nine initials keep the dimmed ink colour of today; borders and backgrounds are as before; manual step in `docs/manual-steps.md`

#### Scenario: Label colour without months (manual)
- **WHEN** an ingredient without months is opened
- **THEN** all 12 initials are in the diet's dark accent text colour, with the same border and background as before; manual step in `docs/manual-steps.md`

#### Scenario: Colour follows the diet (manual)
- **WHEN** a vegan, a vegetarian and a diet-none ingredient with months are opened
- **THEN** the selected initials are dark green, dark olive and dark terracotta respectively, each the darker shade of the hue of the page's badge; manual step in `docs/manual-steps.md`

#### Scenario: Contrast of the selected labels
- **WHEN** `--accent-ink` and `--accent-soft` of each of the three diets are read from `src/app.css` and the WCAG contrast ratio of the first on the second is computed
- **THEN** it is at least 4.5:1 for vegan, for vegetarian and for none
