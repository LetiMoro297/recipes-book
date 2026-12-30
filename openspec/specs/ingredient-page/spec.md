# ingredient-page Specification

## Purpose
Defines the ingredient page: its route, the order of its parts (photo, category and diet, name, cost, season, origin, allergens) and the collapsible list of the recipes that use the ingredient.
## Requirements
### Requirement: Page order
The page SHALL present these parts, in this order from top to bottom: the photo, the category with the diet badge, the name and the description, the cost, the season, the origin, the allergens, the recipes using the ingredient. A part that the requirements below say is not shown leaves no heading, label or empty space behind.

#### Scenario: Full ingredient
- **WHEN** an ingredient with a photo, a description, months, origin, allergens and one recipe is requested over HTTP
- **THEN** in the HTML the photo, the category, the `h1`, the description, the cost, the season, the origin, the allergens and the recipes section appear in this order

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

### Requirement: Name and description
The page SHALL show the ingredient's name as a serif heading (`h1`) and, when the ingredient has a description, the description as a paragraph below it. Without description no paragraph is shown.

#### Scenario: Description present
- **WHEN** the ingredient has the description "Bulbo aromatico."
- **THEN** the HTML has a paragraph "Bulbo aromatico." after the `h1`

#### Scenario: Description absent
- **WHEN** the ingredient has no description
- **THEN** the HTML has no description paragraph between the `h1` and the cost

### Requirement: Cost
The page SHALL show the relative cost as three euro signs, of which as many as the level are emphasised (`low` one, `medium` two, `high` three) and the others dimmed. The signs SHALL be hidden from assistive technology and the page SHALL contain, for them, the text from `src/lib/labels.ts`: "Costo basso", "Costo medio" or "Costo alto".

#### Scenario: Levels
- **WHEN** ingredients of cost `low`, `medium` and `high` are requested
- **THEN** their pages show 1, 2 and 3 emphasised euro signs out of 3 and the texts "Costo basso", "Costo medio" and "Costo alto"

#### Scenario: Dimming (manual)
- **WHEN** an ingredient of cost `medium` is opened
- **THEN** "€€" is clearly stronger than the third "€", which is dimmed but still visible; manual step in `docs/manual-steps.md`

### Requirement: Origin
When the ingredient has an origin, the page SHALL show, under the label "Origine", the Italian names of its countries from `src/lib/labels.ts`, each preceded by its flag emoji (hidden from assistive technology). Italy (`IT`), when present, comes first; the other countries follow in the order written. At most 3 countries are shown: when the origin has more, the text "e altri" follows the third. Without origin the line, with its label, is not shown.

#### Scenario: Italy first
- **WHEN** the origin is `[ES, IT]`
- **THEN** the page shows "Italia" before "Spagna", each with its flag

#### Scenario: Written order
- **WHEN** the origin is `[FR, ES]`
- **THEN** the page shows "Francia" before "Spagna", and no "e altri"

#### Scenario: More than three
- **WHEN** the origin is `[FR, ES, DE, IT, PT]`
- **THEN** the page shows exactly "Italia", "Francia" and "Spagna" followed by "e altri", and neither "Germania" nor "Portogallo"

#### Scenario: Exactly three
- **WHEN** the origin is `[FR, ES, DE]`
- **THEN** the page shows the three names and no "e altri"

#### Scenario: No origin
- **WHEN** the ingredient has no origin
- **THEN** the HTML does not contain the label "Origine"

### Requirement: Allergens
The page SHALL always show the label "Allergeni" followed by: the Italian names of the ingredient's allergens, in the order of the EU list of `src/lib/content-codes.ts` whatever the order written; or "Nessuno" when declared without allergens; or "non indicato" when not stated.

#### Scenario: EU order
- **WHEN** the allergens written are `[milk, gluten, eggs]`
- **THEN** the page lists "Glutine", "Uova", "Latte"

#### Scenario: Declared none
- **WHEN** the ingredient is declared without allergens
- **THEN** the page shows "Allergeni" with "Nessuno"

#### Scenario: Not stated
- **WHEN** the ingredient has no allergen and no declaration
- **THEN** the page shows "Allergeni" with "non indicato"

#### Scenario: No allergens
- **WHEN** the ingredient has no allergen row
- **THEN** the HTML still contains the label "Allergeni", with the value of the two scenarios above

### Requirement: Page look
The page SHALL follow the paper cookbook look of ADR 0003: it SHALL use the custom properties of `src/app.css` (palette, fonts, diet colours) instead of repeating colour values.

#### Scenario: Look and layout (manual)
- **WHEN** the page is opened at 1280 pixels wide
- **THEN** it has the cream background, warm brown text and serif heading of the site; manual step in `docs/manual-steps.md`

### Requirement: Ingredient page served
The site SHALL serve, at `/ingredienti/<id>` (the path of `ingredientPath(id)`), a page for every ingredient of the database. The data is read on every request. An unknown id SHALL answer HTTP 404 with the not-found page. The `<title>` is "<name> – Ricettario collaborativo" (`pageTitle`) and the name is the only `h1`. A deleted ingredient gets instead the screen of capability `ingredient-delete`, with the same `<title>`, and no other requirement of this capability applies to it.

#### Scenario: Existing ingredient
- **WHEN** the ingredient `aglio` named "Aglio" exists and `GET /ingredienti/aglio` is requested over HTTP
- **THEN** the answer is HTTP 200, the `<title>` is "Aglio – Ricettario collaborativo", the page has one `h1` with "Aglio" and the site header

#### Scenario: Unknown ingredient
- **WHEN** `GET /ingredienti/nope` is requested and no ingredient `nope` exists
- **THEN** the answer is HTTP 404 with the page "Pagina non trovata" and the site header

#### Scenario: Reflects the database
- **WHEN** the content import changes the name of the ingredient while the server runs and the page is requested again
- **THEN** the page shows the new name without restarting the server

#### Scenario: Deleted ingredient
- **WHEN** the deleted ingredient `aglio` named "Aglio" is requested
- **THEN** the answer is HTTP 200, the `<title>` is "Aglio – Ricettario collaborativo" and the only `h1` is "Ingrediente mancante!"

### Requirement: Ingredient page text escaping
All text from the content (name, description, category, recipe titles) SHALL be shown on the ingredient page as text: markup in it is escaped.

#### Scenario: Names are text
- **WHEN** an ingredient is named `Sale & <pepe>` with the description `<b>forte</b>`
- **THEN** the page shows them literally and the HTML contains them escaped (`&amp;`, `&lt;`), not as markup

### Requirement: Category and diet badge
Below the photo the page SHALL show the name of the ingredient's category (from the categories list, not its id) and, for the diets `vegan` and `vegetarian`, a badge with the masculine label of the diet capitalised from `src/lib/labels.ts` ("Vegano", "Vegetariano"). For the diet `none` it SHALL show no badge text.

#### Scenario: Vegan
- **WHEN** an ingredient of category "Verdura e ortaggi" and diet `vegan` is requested
- **THEN** the HTML contains "Verdura e ortaggi" and a badge "Vegano", and the page root has `data-diet="vegan"`

#### Scenario: Vegetarian
- **WHEN** an ingredient with diet `vegetarian` is requested
- **THEN** the HTML contains a badge "Vegetariano" and `data-diet="vegetarian"`, and no "Vegano"

#### Scenario: None
- **WHEN** an ingredient with diet `none` is requested
- **THEN** the HTML contains neither "Vegano" nor "Vegetariano", has `data-diet="none"`, and still shows the category

### Requirement: Ingredient diet accent
The page SHALL carry the diet code in a `data-diet` attribute on its root element, and the page's diet accent (the badge, and a rule or border of the page) SHALL use the colours `--diet-<code>` and `--diet-<code>-soft` of the site stylesheet, so that all three diets, `none` included, are colour-coded.

#### Scenario: Accent colours (manual)
- **WHEN** three ingredients with the three diets are opened
- **THEN** the accent of each page is green for vegan, lighter green and warm yellow for vegetarian, terracotta for none, and they are told apart at a glance; manual step in `docs/manual-steps.md`

### Requirement: Season all year
An ingredient without months is available all year: it SHALL show the same strip with all 12 months highlighted, exactly as an ingredient with all 12 months does. The text "Tutto l'anno" SHALL NOT appear on the page and SHALL NOT be defined anywhere in the code.

#### Scenario: All year
- **WHEN** the ingredient has no months
- **THEN** the HTML has the 12 month cells in order, all highlighted, with the accessible texts "gennaio (di stagione)" … "dicembre (di stagione)", and does not contain "Tutto l'anno"

#### Scenario: All twelve months written
- **WHEN** the ingredient has the 12 months written
- **THEN** its strip is identical to that of an ingredient without months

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

### Requirement: Recipes using the ingredient order
The links SHALL be in Italian alphabetical order of the titles, ignoring case; accents sort with their base letter; recipes whose titles compare equal are ordered by id.

#### Scenario: Order of the links
- **WHEN** the ingredient is used by the recipes titled "Torta", "arrosto" and "Àcini", and by two recipes titled "Pane" with the ids `pane-b` and `pane-a`
- **THEN** the links are in this order: "Àcini", "arrosto", "Pane" (`pane-a`), "Pane" (`pane-b`), "Torta"

### Requirement: No recipe uses the ingredient
When no recipe uses the ingredient, the page SHALL show the text "Nessuna ricetta usa ancora questo ingrediente." instead of the section.

#### Scenario: No recipe
- **WHEN** no recipe uses the ingredient
- **THEN** the HTML shows "Nessuna ricetta usa ancora questo ingrediente." and contains neither a `<details>` nor a link to `/ricette/`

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

### Requirement: Ingredient edit link
For who can edit, the ingredient page SHALL show a link "Modifica" to `/modifica/ingrediente/<id>/riepilogo`, on the line of the category and the diet badge. For anyone else the page SHALL have no such link and no empty space in its place.

#### Scenario: By level
- **WHEN** the page of `aglio` is requested by users with the levels `read`, `add` and `edit`, and by the owner
- **THEN** only the last two get the link, with `href="/modifica/ingrediente/aglio/riepilogo"`

#### Scenario: Look and phone (manual)
- **WHEN** the page of a vegan ingredient is opened by an editor at 360 and at 1280 pixels wide
- **THEN** the link is easy to tap and nothing overflows; manual step in `docs/manual-steps.md`

