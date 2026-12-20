## MODIFIED Requirements

### Requirement: Season strip
The page SHALL show a strip of the 12 months in calendar order, each cell showing the initial of its month ("G F M A M G L A S O N D"), with the months of the ingredient's season highlighted. The text of a highlighted cell SHALL be in the diet accent colour (`--accent`); that of the other cells is not. The accessible text of each cell is the full month name from `src/lib/labels.ts` and that of a highlighted cell is the month name followed by " (di stagione)", so the season does not rely on colour.

#### Scenario: Season months
- **WHEN** the ingredient has the months 6, 7 and 8 and its page is requested
- **THEN** the HTML has 12 month cells in order, whose accessible texts are "gennaio" … "dicembre", with "giugno (di stagione)", "luglio (di stagione)" and "agosto (di stagione)" in place of the plain names of those three, and the visible initials are G F M A M G L A S O N D

#### Scenario: Months in any written order
- **WHEN** the ingredient has the months `[12, 1]`
- **THEN** the cells are still in calendar order with "gennaio (di stagione)" and "dicembre (di stagione)" highlighted

#### Scenario: Strip highlighted (manual)
- **WHEN** an ingredient without months and one with months 6 to 8 are opened
- **THEN** the first shows all 12 cells highlighted, the second only three; manual step in `README.md`

#### Scenario: Label colour of selected months (manual)
- **WHEN** an ingredient with months 6 to 8 is opened
- **THEN** the initials G, L, A of the three selected cells are in the diet accent colour (the same `--accent` as the badge and top rule), while the other nine initials keep the dimmed ink colour of today; borders and backgrounds are as before; manual step in `README.md`

#### Scenario: Label colour without months (manual)
- **WHEN** an ingredient without months is opened
- **THEN** all 12 initials are in the diet accent colour, with the same border and background as before; manual step in `README.md`

#### Scenario: Colour follows the diet (manual)
- **WHEN** a vegan, a vegetarian and a diet-none ingredient with months are opened
- **THEN** the selected initials are green, lighter green or warm yellow, and terracotta respectively, always the colour of the page's badge; manual step in `README.md`
