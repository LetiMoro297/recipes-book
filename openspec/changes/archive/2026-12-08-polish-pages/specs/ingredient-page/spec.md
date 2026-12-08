## MODIFIED Requirements

### Requirement: Page order
The page SHALL present these parts, in this order from top to bottom: the back link (capability `site-layout`), the photo, the category with the diet badge, the name and the description, the cost, the season, the origin, the allergens, the recipes using the ingredient. A part that the requirements below say is not shown leaves no heading, label or empty space behind. The layout is mobile first and stays within the site's content column.

#### Scenario: Full ingredient
- **WHEN** an ingredient with a photo, a description, months, origin, allergens and one recipe is requested over HTTP
- **THEN** in the HTML the back link, the photo, the category, the `h1`, the description, the cost, the season, the origin, the allergens and the recipes section appear in this order

### Requirement: Season
The page SHALL show a strip of the 12 months in calendar order, each cell showing the initial of its month ("G F M A M G L A S O N D"), with the months of the ingredient's season highlighted. The accessible text of each cell is the full month name from `src/lib/labels.ts` and the accessible text of a highlighted cell is the month name followed by " (di stagione)", so the season does not rely on colour. An ingredient without months is available all year: it SHALL show the same strip with all 12 months highlighted, exactly as an ingredient with all 12 months does. The text "Tutto l'anno" SHALL NOT appear on the page and SHALL NOT be defined anywhere in the code.

#### Scenario: Season months
- **WHEN** the ingredient has the months 6, 7 and 8 and its page is requested
- **THEN** the HTML has 12 month cells in order, whose accessible texts are "gennaio" … "dicembre", with "giugno (di stagione)", "luglio (di stagione)" and "agosto (di stagione)" in place of the plain names of those three, and the visible initials are G F M A M G L A S O N D

#### Scenario: All year
- **WHEN** the ingredient has no months
- **THEN** the HTML has the 12 month cells in order, all highlighted, with the accessible texts "gennaio (di stagione)" … "dicembre (di stagione)", and does not contain "Tutto l'anno"

#### Scenario: All twelve months written
- **WHEN** the ingredient has the 12 months written
- **THEN** its strip is identical to that of an ingredient without months

#### Scenario: Months in any written order
- **WHEN** the ingredient has the months `[12, 1]`
- **THEN** the cells are still in calendar order with "gennaio (di stagione)" and "dicembre (di stagione)" highlighted

#### Scenario: Strip highlighted (manual)
- **WHEN** an ingredient without months and one with months 6 to 8 are opened
- **THEN** the first shows all 12 cells in the diet accent colour, the second only three; manual step in `README.md`
