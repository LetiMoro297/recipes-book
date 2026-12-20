## MODIFIED Requirements

### Requirement: Photo
The page SHALL show the ingredient's photo at the top, as an image whose source is `photoPath('ingredients', …)`, cropped to a square (`object-fit: cover`), with the ingredient name as its alternative text; the frame's position and size follow the capability `photo-frame`. An ingredient without photo SHALL show a decorative placeholder in the same square, drawn with CSS or inline SVG, hidden from assistive technology, with no `img` element.

#### Scenario: With a photo
- **WHEN** the ingredient `aglio` has a photo and its page is requested
- **THEN** the HTML has an `img` with `src="/foto/ingredienti/aglio"` and `alt="Aglio"`, and that URL answers HTTP 200

#### Scenario: Without a photo
- **WHEN** the ingredient `olio` has no photo and its page is requested
- **THEN** the HTML has no `img` element and has the placeholder (hidden from assistive technology)

#### Scenario: Square crop (manual)
- **WHEN** a landscape and a portrait photo are put on two ingredients and their pages are opened at 360 and 1280 pixels wide
- **THEN** both photos are shown in a square, filling it and cropped; manual step in `docs/manual-steps.md`

### Requirement: Cost
The page SHALL show the relative cost as three euro signs, of which as many as the level are emphasised (`low` one, `medium` two, `high` three) and the others dimmed. The signs SHALL be hidden from assistive technology and the page SHALL contain, for them, the text from `src/lib/labels.ts`: "Costo basso", "Costo medio" or "Costo alto".

#### Scenario: Levels
- **WHEN** ingredients of cost `low`, `medium` and `high` are requested
- **THEN** their pages show 1, 2 and 3 emphasised euro signs out of 3 and the texts "Costo basso", "Costo medio" and "Costo alto"

#### Scenario: Dimming (manual)
- **WHEN** an ingredient of cost `medium` is opened
- **THEN** "€€" is clearly stronger than the third "€", which is dimmed but still visible; manual step in `docs/manual-steps.md`

### Requirement: Page look
The page SHALL follow the paper cookbook look of ADR 0003: it SHALL use the custom properties of `src/app.css` (palette, fonts, diet colours) instead of repeating colour values.

#### Scenario: Look and layout (manual)
- **WHEN** the page is opened at 1280 pixels wide
- **THEN** it has the cream background, warm brown text and serif heading of the site; manual step in `docs/manual-steps.md`

### Requirement: Ingredient diet accent
The page SHALL carry the diet code in a `data-diet` attribute on its root element, and the page's diet accent (the badge, and a rule or border of the page) SHALL use the colours `--diet-<code>` and `--diet-<code>-soft` of the site stylesheet, so that all three diets, `none` included, are colour-coded.

#### Scenario: Accent colours (manual)
- **WHEN** three ingredients with the three diets are opened
- **THEN** the accent of each page is green for vegan, lighter green and warm yellow for vegetarian, terracotta for none, and they are told apart at a glance; manual step in `docs/manual-steps.md`

### Requirement: Season strip
The page SHALL show a strip of the 12 months in calendar order, each cell showing the initial of its month ("G F M A M G L A S O N D"), with the months of the ingredient's season highlighted. The text of a highlighted cell SHALL be a dark shade of the diet colour (`--accent-ink`) with a contrast of at least 4.5:1 on `--accent-soft`; that of the other cells is not. The accessible text of each cell is the full month name from `src/lib/labels.ts` and that of a highlighted cell is the month name followed by " (di stagione)", so the season does not rely on colour.

#### Scenario: Season months
- **WHEN** the ingredient has the months 6, 7 and 8 and its page is requested
- **THEN** the HTML has 12 month cells in order, whose accessible texts are "gennaio" … "dicembre", with "giugno (di stagione)", "luglio (di stagione)" and "agosto (di stagione)" in place of the plain names of those three, and the visible initials are G F M A M G L A S O N D

#### Scenario: Months in any written order
- **WHEN** the ingredient has the months `[12, 1]`
- **THEN** the cells are still in calendar order with "gennaio (di stagione)" and "dicembre (di stagione)" highlighted

#### Scenario: Strip highlighted (manual)
- **WHEN** an ingredient without months and one with months 6 to 8 are opened
- **THEN** the first shows all 12 cells highlighted, the second only three; manual step in `docs/manual-steps.md`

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

### Requirement: Recipes using the ingredient list
At the bottom the page SHALL list the recipes that use the ingredient. When there is at least one, it SHALL be a native collapsible section (`<details>`), closed by default, whose summary is "Ricette con questo ingrediente (N)" with N the number of recipes, containing a link to `recipePath(id)` for each recipe, showing its title. A recipe appears once even when the ingredient is on several of its lines.

#### Scenario: Recipes listed
- **WHEN** the recipes `zuppa` ("Zuppa") and `aglio-olio` ("Pasta aglio e olio") use the ingredient `aglio`, and its page is requested
- **THEN** the HTML has a `<details>` without the `open` attribute, with summary "Ricette con questo ingrediente (2)", and inside links to `/ricette/aglio-olio` ("Pasta aglio e olio") then `/ricette/zuppa` ("Zuppa")

#### Scenario: Several lines of one recipe
- **WHEN** one recipe has the ingredient on two of its lines
- **THEN** the summary says "(1)" and the recipe is linked once

#### Scenario: Other recipes not listed
- **WHEN** a recipe does not use the ingredient
- **THEN** it is not in the list

#### Scenario: Collapsed by default (manual)
- **WHEN** the page of an ingredient with recipes is opened in a browser
- **THEN** only the summary is visible; a click opens the list and a second click closes it; manual step in `docs/manual-steps.md`
