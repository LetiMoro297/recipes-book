## MODIFIED Requirements

### Requirement: Photo
The page SHALL show the recipe's photo at the top, as an image whose source is `photoPath('recipes', …)`, cropped to a landscape 4:3 frame (`object-fit: cover`), with the recipe title as its alternative text; the frame's position and size follow the capability `photo-frame`. A recipe without photo SHALL show a decorative placeholder in the same frame, drawn with CSS or inline SVG, hidden from assistive technology, with no `img` element.

#### Scenario: With a photo
- **WHEN** the recipe `pasta` has a photo and its page is requested
- **THEN** the HTML has an `img` with `src="/foto/ricette/pasta"` and the recipe title as `alt`, and that URL answers HTTP 200

#### Scenario: Without a photo
- **WHEN** the recipe `torta` has no photo and its page is requested
- **THEN** the HTML has no `img` element and has the placeholder (hidden from assistive technology)

#### Scenario: Landscape crop (manual)
- **WHEN** a landscape and a portrait photo are put on two recipes and their pages are opened at 360 and 1280 pixels wide
- **THEN** both photos are shown in a 4:3 landscape frame, filling it and cropped; manual step in `docs/manual-steps.md`

### Requirement: Difficulty
The page SHALL show the difficulty (1 to 5) as five small icons drawn in inline SVG, of which as many as the level are filled and the others dimmed. The icons SHALL be hidden from assistive technology and the page SHALL contain, for them, the text "Difficoltà N su 5" (N the level).

#### Scenario: Levels
- **WHEN** recipes of difficulty 1, 3 and 5 are requested
- **THEN** their pages show 1, 3 and 5 filled icons out of 5 and the texts "Difficoltà 1 su 5", "Difficoltà 3 su 5" and "Difficoltà 5 su 5"

#### Scenario: Dimming (manual)
- **WHEN** a recipe of difficulty 2 is opened
- **THEN** the first two icons are clearly stronger than the other three, which are dimmed but still visible; manual step in `docs/manual-steps.md`

### Requirement: Page look
The page SHALL follow the paper cookbook look of ADR 0003: it SHALL use the custom properties of `src/app.css` (palette, fonts, diet colours) instead of repeating colour values. The visually hidden text utility `.sr-only` SHALL be defined once, in `src/app.css`, and used by both the ingredient and the recipe page.

#### Scenario: One definition of the hidden text style
- **WHEN** `src/app.css` and the pages are read
- **THEN** `.sr-only` is defined in `src/app.css` and in no page component

#### Scenario: Look and layout (manual)
- **WHEN** the page is opened at 1280 pixels wide
- **THEN** it has the cream background, warm brown text and serif heading of the site, and the ingredients and the servings control are readable and usable; manual step in `docs/manual-steps.md`

### Requirement: Ingredient groups
When the ingredient lines of a recipe have groups, the page SHALL show, under "Ingredienti", the lines grouped as written, with the group name as a subheading (`h3`) before the first line and before every line whose group differs from the previous line's. Lines are shown as in "Ingredient lines", and the servings control rescales every line whatever its group. Without groups the lines show no subheading.

#### Scenario: Subheadings
- **WHEN** a recipe has the lines `farina` and `uova` in the group `Impasto`, then `zucchero` in the group `Crema`
- **THEN** in the HTML the subheading "Impasto", "Farina", "Uova", the subheading "Crema" and "Zucchero" appear in this order, the subheadings as `h3`

#### Scenario: Group back after another
- **WHEN** a recipe has lines with the groups `Impasto`, `Crema` and `Impasto`
- **THEN** the page shows three subheadings, "Impasto", "Crema" and "Impasto", each before its line

#### Scenario: Same ingredient in two groups
- **WHEN** a recipe has `uova` 2 in the group `Impasto` and `uova` 1 in the group `Crema`
- **THEN** the page shows "Uova" with "2" under "Impasto" and "Uova" with "1" under "Crema", both linked to `/ingredienti/uova`

#### Scenario: No groups
- **WHEN** no ingredient line of a recipe has a group
- **THEN** the "Ingredienti" part has no `h3`

#### Scenario: Group names are text
- **WHEN** an ingredient group is `Per la <crema>`
- **THEN** the page shows it literally and the HTML contains it escaped (`&lt;crema&gt;`), not as markup

#### Scenario: Groups look (manual)
- **WHEN** a recipe with ingredient and step groups is opened at 360 and 1280 pixels wide
- **THEN** the ingredient subheadings and the bold step group names stand out from the lines and steps, and the step numbers stay aligned with their text; manual step in `docs/manual-steps.md`

### Requirement: Recipe diet accent
The page SHALL carry the diet code in a `data-diet` attribute on its root element, and the page's diet accent (the badge, and a rule or border of the page) SHALL use the colours `--diet-<code>` and `--diet-<code>-soft` of the site stylesheet, exactly as the ingredient page does, so that all three diets, `none` included, are colour-coded.

#### Scenario: Accent colours (manual)
- **WHEN** three recipes with the three diets are opened
- **THEN** the accent of each page is green for vegan, lighter green and warm yellow for vegetarian, terracotta for none, and they are told apart at a glance; manual step in `docs/manual-steps.md`

### Requirement: Servings control field
Next to the heading "Ingredienti" the page SHALL show a control labelled "Persone" made of a "−" button, a numeric text field and a "+" button, whose value is the recipe's `servings` when the page is first shown. The value ranges from 1 to 99: "−" is disabled at 1 or less and "+" at 99 or more; the buttons change the value by 1.

#### Scenario: Server-rendered default
- **WHEN** a recipe for 4 servings with the line `pasta` 500 `g` is requested over HTTP
- **THEN** the HTML has the control labelled "Persone" with a field of value 4, a "−" and a "+" button, and the line "500 g"

#### Scenario: Limits in the markup
- **WHEN** a recipe for 1 serving and a recipe for 99 servings are requested over HTTP
- **THEN** in the first the "−" button is disabled and the "+" button is not; in the second the "+" button is disabled and the "−" button is not

#### Scenario: Controls (manual)
- **WHEN** the page of a recipe for 4 servings is opened in a browser and "+" is clicked, then "−" twice, then 3 is typed in the field and Enter pressed, then the field is emptied and focus leaves it, then `0` is typed and Enter pressed, then `150` is typed and focus leaves the field
- **THEN** the field reads 5, 4, 3 and the quantities follow each value live; after emptying, `0` and `150` the field returns to 3; "−" is disabled at 1 and "+" at 99; manual step in `docs/manual-steps.md`

### Requirement: Servings server rendering
The server SHALL render the page with the recipe's own servings and quantities, so that without JavaScript the page is complete and readable (the control then has no effect).

#### Scenario: Without JavaScript (manual)
- **WHEN** the page is opened in a browser with JavaScript disabled
- **THEN** it shows the recipe's own servings and quantities, complete and readable; manual step in `docs/manual-steps.md`
