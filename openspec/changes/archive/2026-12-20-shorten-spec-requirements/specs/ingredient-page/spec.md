## REMOVED Requirements

### Requirement: Ingredient page route
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Category and diet
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Season
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Recipes using the ingredient
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: Ingredient page served
The site SHALL serve, at `/ingredienti/<id>` (the path of `ingredientPath(id)`), a page for every ingredient of the database. The data comes from the database filled by the content import, read on every request. An id that is not in the database SHALL answer HTTP 404 with the site's not-found page. The `<title>` is "<name> – Ricettario collaborativo" (`pageTitle` of the ingredient name) and the name is the only `h1` of the page.

#### Scenario: Existing ingredient
- **WHEN** the ingredient `aglio` named "Aglio" exists and `GET /ingredienti/aglio` is requested over HTTP
- **THEN** the answer is HTTP 200, the `<title>` is "Aglio – Ricettario collaborativo", the page has one `h1` with "Aglio" and the site header

#### Scenario: Unknown ingredient
- **WHEN** `GET /ingredienti/nope` is requested and no ingredient `nope` exists
- **THEN** the answer is HTTP 404 with the page "Pagina non trovata" and the site header

#### Scenario: Reflects the database
- **WHEN** the content import changes the name of the ingredient while the server runs and the page is requested again
- **THEN** the page shows the new name without restarting the server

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
- **THEN** the accent of each page is green for vegan, lighter green and warm yellow for vegetarian, terracotta for none, and they are told apart at a glance; manual step in `README.md`

### Requirement: Season strip
The page SHALL show a strip of the 12 months in calendar order, each cell showing the initial of its month ("G F M A M G L A S O N D"), with the months of the ingredient's season highlighted. The accessible text of each cell is the full month name from `src/lib/labels.ts` and the accessible text of a highlighted cell is the month name followed by " (di stagione)", so the season does not rely on colour.

#### Scenario: Season months
- **WHEN** the ingredient has the months 6, 7 and 8 and its page is requested
- **THEN** the HTML has 12 month cells in order, whose accessible texts are "gennaio" … "dicembre", with "giugno (di stagione)", "luglio (di stagione)" and "agosto (di stagione)" in place of the plain names of those three, and the visible initials are G F M A M G L A S O N D

#### Scenario: Months in any written order
- **WHEN** the ingredient has the months `[12, 1]`
- **THEN** the cells are still in calendar order with "gennaio (di stagione)" and "dicembre (di stagione)" highlighted

#### Scenario: Strip highlighted (manual)
- **WHEN** an ingredient without months and one with months 6 to 8 are opened
- **THEN** the first shows all 12 cells in the diet accent colour, the second only three; manual step in `README.md`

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
- **THEN** only the summary is visible; a click opens the list and a second click closes it; manual step in `README.md`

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
