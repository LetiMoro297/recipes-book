# card-index Specification

## Purpose

Defines the card index `/schedario`: a box of index cards with a divider for every letter A–Z, the recipes filed and sorted by their index key with a tab each, and the index card of a recipe opened over the box.
## Requirements
### Requirement: Letter dividers
The box SHALL hold, from top to bottom, one divider card for each letter `A` to `Z` in alphabetical order, all 26 (`J`, `K`, `W`, `X`, `Y` included), each showing its letter, whether or not any recipe is filed under it. There SHALL be no other divider (no "#" or "other").

#### Scenario: Empty database
- **WHEN** the database holds no recipe and `/schedario` is requested
- **THEN** the answer is HTTP 200, the page shows the 26 dividers `A` to `Z` in order and no link to `/schedario#` or `/ricette/`

#### Scenario: Empty letters still shown
- **WHEN** the database holds only recipes filed under `A` and `P`
- **THEN** the page still shows the 26 dividers `A` to `Z` in order, the dividers `B` to `O` and `Q` to `Z` with no tab after them

### Requirement: Filing and order
Every recipe SHALL appear once in the box, after the divider of its index letter and before the next divider (the index key and letter of `content-files`, "Recipe index key and title" and "Recipe index letter": the `index_title` when written, else the title). Within a letter the recipes SHALL be sorted by index key in Italian alphabetical order, ignoring case and accents; recipes whose keys compare equal are ordered by id.

#### Scenario: Filed by index title
- **WHEN** the recipes are `pasta-aglio-olio` ("Pasta aglio e olio", `index_title` "aglio e olio") and `pane` ("Pane", no `index_title`)
- **THEN** the tab of `pasta-aglio-olio` is after the divider `A` and before `B`, and the tab of `pane` is after `P` and before `Q`

#### Scenario: Sorted within a letter
- **WHEN** the recipes filed under `A` have the index keys "Arancini", "aglio e olio", "Àcini di pepe" and "Asparagi"
- **THEN** their tabs appear in the order "Àcini di pepe", "aglio e olio", "Arancini", "Asparagi"

#### Scenario: Accented letter filed under its base letter
- **WHEN** a recipe is titled "Éclair al caffè" with no `index_title`
- **THEN** its tab is after the divider `E` and before `F`

#### Scenario: Equal keys ordered by id
- **WHEN** the recipes `spaghetti-aglio-olio` ("Spaghetti aglio e olio") and `pasta-aglio-olio` ("Pasta aglio e olio") both have the `index_title` "aglio e olio"
- **THEN** the tab of `pasta-aglio-olio` comes before the tab of `spaghetti-aglio-olio`

### Requirement: Card index page
The site SHALL serve the card index at `/schedario` (`cardIndexPath`, capability `site-urls`). The data comes from the database filled by the content import, read on every request. The `<title>` is "Schedario – Ricettario collaborativo" (`pageTitle`) and the page has one `h1`, "Schedario", hidden visually but read by assistive technology (`.sr-only`). The page has the site header and no back link.

#### Scenario: Page served
- **WHEN** `GET /schedario` is requested over HTTP
- **THEN** the answer is HTTP 200, the `<title>` is "Schedario – Ricettario collaborativo", the page has the site header and exactly one `h1`, with the text "Schedario" and the class `sr-only`

#### Scenario: Reflects the database
- **WHEN** the content import changes the title of a recipe while the server runs and `/schedario` is requested again
- **THEN** the page shows the new title without restarting the server

### Requirement: Card index text escaping
All text from the content (titles, ingredient, tool and course names) SHALL be shown on the card index as text: markup in it is escaped.

#### Scenario: Texts are text
- **WHEN** a recipe is titled `Pane & <burro>` and `/schedario` is requested
- **THEN** its tab shows the title literally and the HTML contains it escaped (`&amp;`, `&lt;`), not as markup

### Requirement: Recipe tab title
Every recipe in the box SHALL have a tab showing its full title, with its index part in bold: the first occurrence of the `index_title` in the title is bold and the rest of the title is in normal weight; without `index_title` the whole title is bold. The tab SHALL be a link to `cardPath(id)` (`/schedario#<id>`) whose text is the full title.

#### Scenario: Index part in bold
- **WHEN** the recipe `pasta-aglio-olio` is titled "Pasta aglio e olio" with `index_title` "aglio e olio"
- **THEN** its tab is a link with `href="/schedario#pasta-aglio-olio"` whose text is "Pasta aglio e olio", of which only "aglio e olio" is inside a bold element (`strong`)

#### Scenario: Whole title in bold
- **WHEN** the recipe `risotto` is titled "Risotto alla milanese" with no `index_title`
- **THEN** its tab's text is "Risotto alla milanese", all inside one `strong` element

#### Scenario: Index part in the middle
- **WHEN** a recipe is titled "Torta di mele della nonna" with `index_title` "mele"
- **THEN** its tab reads "Torta di ", then "mele" in bold, then " della nonna" in normal weight

#### Scenario: Index part repeated in the title
- **WHEN** a recipe is titled "Pane e pane" with `index_title` "pane"
- **THEN** only the second word, "pane", is bold (the first occurrence of the exact text `pane`)

### Requirement: Tab diet colour
The tab SHALL carry the recipe's diet code (derived as on the recipe page, capability `recipe-page`) in a `data-diet` attribute and be coloured with the colours of that diet (`--diet-<code>`, `--diet-<code>-soft`), like the recipe's card. With a missing ingredient it is light red instead (capability `ingredient-delete`).

#### Scenario: Diet colour
- **WHEN** three recipes are vegan, vegetarian and with an ingredient of diet `none`
- **THEN** their tabs carry `data-diet="vegan"`, `data-diet="vegetarian"` and `data-diet="none"`

### Requirement: Card opening
Clicking a tab SHALL show the index card of that recipe over the box and change the address to `/schedario#<id>`, adding one entry to the browser history; the box stays under it and is not scrolled. The card SHALL be a modal dialog labelled by the recipe title. Opening and closing move as defined in "Card opening animation" and "Card closing animation"; the page and the box appear with no animation.

#### Scenario: Open, Back, Forward (manual)
- **WHEN** `/schedario` is opened, a tab is clicked, then Back, then Forward are pressed
- **THEN** after the click the card is shown over the box and the address is `/schedario#<id>`; after Back the card is gone and the address is `/schedario`, with the box where it was; after Forward the card is shown again; checked by the browser tests (`tests/e2e/browser/`); that the box stays where it was is a manual step in `docs/manual-steps.md`

### Requirement: Card closing by click outside or Escape
While a card is open, a click outside the card SHALL close it: when the card was opened from a tab, as Back does (the history entry of the card is removed, so Forward reopens it and Back from the box does not); when the page was opened at `/schedario#<id>`, the address becomes `/schedario` with no new history entry. The Escape key SHALL close it as a click outside does. While an ingredient card is open (capability `ingredient-card`), the first click or Escape closes only that one.

#### Scenario: Click outside and Escape (manual)
- **WHEN** a card is opened from a tab and the area outside the card is clicked, then another card is opened and Escape is pressed, then Back is pressed
- **THEN** each card closes, the address is `/schedario`, and the last Back leaves the card index (it reopens no card); a click inside the card does not close it; checked by the browser tests (`tests/e2e/browser/`)

#### Scenario: Ingredient card first (manual)
- **WHEN** a recipe card and an ingredient card are open and Escape is pressed twice; then both are opened again and the dimmed area is clicked twice
- **THEN** each first action closes only the ingredient card and each second one the recipe card, ending at `/schedario`; checked by the browser tests (`tests/e2e/browser/`)

### Requirement: Card closing by Back
While a card is open, the browser's Back button SHALL close it (the address returns to `/schedario`). The back button (capability `back-button`) does not close it: it is faded.

#### Scenario: Back buttons close the card
- **WHEN** a card is open and the browser's Back button is pressed, and again, with a card open, the faded back button inside the dialog is clicked
- **THEN** the browser's Back closes the card and the address returns to `/schedario`; the dialog's button closes nothing; manual step in `docs/manual-steps.md`

### Requirement: Card opened from the address
Opening `/schedario#<id>` directly SHALL show the box with that recipe's card open. An address whose hash is not the id of a recipe in the box (`/schedario#nope`, `/schedario#`) SHALL show the box with no card open.

#### Scenario: Card from the address (checked on the pure function)
- **WHEN** the open card is computed for the recipe ids `pasta-aglio-olio` and `torta` from the hashes `#torta`, `#nope`, `#` and the empty hash
- **THEN** the results are `torta`, none, none and none

#### Scenario: Server-rendered box
- **WHEN** `GET /schedario` is requested over HTTP for a database with recipes
- **THEN** the HTML has the box with all the tabs and no open card (the hash is never sent to the server)

#### Scenario: Direct address (manual)
- **WHEN** `/schedario#<id>` of an existing recipe is opened in a new tab and the area outside the card is clicked
- **THEN** the card of that recipe is shown open over the box; after the click the card is gone, the address is `/schedario` and Back leaves the card index; the card shown open is checked by the browser tests (`tests/e2e/browser/`); closing it from that address is a manual step in `docs/manual-steps.md`

#### Scenario: Unknown id (manual)
- **WHEN** `/schedario#nope` is opened
- **THEN** the box is shown with no card open; checked by the browser tests (`tests/e2e/browser/`)

### Requirement: Card parts
The index card SHALL show, in this order from top to bottom: the recipe title as its heading; the photo; the ingredients; the times; the tools; the difficulty; the course name; the allergens; the link to the recipe page. Each part is defined in the requirements that follow. It SHALL NOT show the servings, the source, the description, the steps or the notes. A part with no data leaves no label or empty space behind, except "Allergeni" with a missing ingredient (see "Card course and allergens").

#### Scenario: Full card
- **WHEN** the card of a recipe with a photo, two ingredients, a cooking time, two tools and an ingredient with allergens is rendered
- **THEN** the title, the photo, "Ingredienti", "Preparazione", "Cottura", "Strumenti", "Difficoltà", the course name, "Allergeni" and "Vai alla ricetta" appear in this order in its HTML

#### Scenario: Parts left out without data
- **WHEN** a recipe has no photo, no `cook_minutes`, no tools and every ingredient declared without allergens
- **THEN** the card has no `img` element and contains neither "Cottura", "Strumenti", "Allergeni" nor "Allergeni incompleti"

#### Scenario: Not on the card
- **WHEN** a recipe with servings 4, the source "Nonna Maria", the description "Pasta veloce.", the step "Bollire l'acqua." and the notes "Si conserva due giorni." is rendered as a card
- **THEN** the card contains none of "Persone", "Nonna Maria", "Pasta veloce.", "Bollire l'acqua." and "Si conserva due giorni."

### Requirement: Card photo
The card SHALL show the recipe photo only when the recipe has one: an image whose source is `photoPath('recipes', …)` with the recipe title as its alternative text; without photo nothing is shown in its place (no placeholder).

#### Scenario: Photo on the card
- **WHEN** the card of a recipe with a photo and the card of a recipe without one are rendered
- **THEN** the first has an `img` whose source is `photoPath('recipes', …)` and whose alternative text is the recipe title; the second has no `img` and no placeholder

### Requirement: Card ingredients
The card SHALL show the label "Ingredienti" and the names of the recipe's ingredients, each once, in the order of their first line in the recipe, each a link to `ingredientPath(id)`, with no quantity, unit or note.

#### Scenario: Ingredients once, linked, without quantities
- **WHEN** a recipe has the lines `aglio` 6 `spicchio`, `pasta` 500 `g` and `aglio` 1 `spicchio` with the note "tritato"
- **THEN** the card lists "Aglio" linked to `/ingredienti/aglio` then "Pasta" linked to `/ingredienti/pasta`, two items in all, and contains none of "6", "500", "spicchi", "g" as a quantity or unit, nor "tritato"

### Requirement: Card times, tools and difficulty
The card SHALL show the preparation time under the label "Preparazione" and, only when the recipe has a cooking time (`cook_minutes` present, even 0), the cooking time under the label "Cottura", in the time format of the recipe page. When the recipe has tools, it SHALL show the label "Strumenti" and the tool names in the order written. It SHALL show the difficulty, with the same five icons and the same hidden text "Difficoltà N su 5" as the recipe page.

#### Scenario: Times and difficulty
- **WHEN** a recipe has `prep_minutes` 15, `cook_minutes` 90 and difficulty 3
- **THEN** the card shows "Preparazione" with "15 min", "Cottura" with "1 h 30 min", 3 filled icons out of 5 and the text "Difficoltà 3 su 5"

### Requirement: Card course and allergens
The card SHALL show the course name. When at least one ingredient, deleted ones aside, has allergens, it SHALL show the label "Allergeni" and the Italian names of the union of those allergens, each once, in the EU order (as on the recipe page). With a missing ingredient the label is there, with the triangle of capability `ingredient-delete`, also without allergens.

#### Scenario: Allergens in EU order
- **WHEN** one ingredient has the allergens `[milk]`, another `[gluten, milk]` and a third `[eggs]`
- **THEN** the card lists "Glutine", "Uova", "Latte" in this order, each once

#### Scenario: Missing ingredient and no allergens
- **WHEN** the only ingredient with allergens of a recipe is deleted
- **THEN** its card shows "Allergeni" with the triangle and no allergen name

### Requirement: Card link to the recipe
At the bottom of the card SHALL be the link "Vai alla ricetta →" (the arrow hidden from assistive technology) to `recipePath(id)`.

#### Scenario: Link to the recipe page
- **WHEN** the card of `pasta-aglio-olio` is rendered
- **THEN** its last element is a link with `href="/ricette/pasta-aglio-olio"` and the text "Vai alla ricetta", followed by the arrow "→" hidden from assistive technology

### Requirement: Card paper look
The card SHALL look like a real paper index card: a visible border and a paper texture, with its background in the soft colour of the recipe's diet (`--diet-<code>-soft`) and its accents in the strong one (`--diet-<code>`), carrying the diet code in a `data-diet` attribute. With a missing ingredient, background and accents are light red instead (capability `ingredient-delete`).

#### Scenario: Diet of the card
- **WHEN** the cards of a vegan, a vegetarian and an other recipe are rendered
- **THEN** they carry `data-diet="vegan"`, `data-diet="vegetarian"` and `data-diet="none"`

### Requirement: Card photo and decoration
The photo SHALL be medium-small (well under the card's width on a desktop) and look taped onto the card with sticky tape. The texture, the tape and every other decoration SHALL be drawn with CSS or inline SVG: no image file, no `data:` URL. The card fits the viewport: when its content is taller than the viewport, the card scrolls inside.

#### Scenario: Paper, colours and tape (manual)
- **WHEN** the cards of three recipes with the three diets, one with a photo, are opened at 1280 pixels wide
- **THEN** each card reads as a paper index card with a border and a texture, its background green for vegan, warm yellow for vegetarian, terracotta for the others, told apart at a glance; the photo is medium-small and looks taped on with sticky tape; manual step in `docs/manual-steps.md`

### Requirement: Card opening animation
When a card opens while the card index is already shown (a tab clicked, or Forward to `/schedario#<id>`), the card SHALL slide out of the box: it starts at its tab's place in the box, as small as the tab is wide, and moves and grows until it is over the box where it rests (centred, full size). Each movement lasts 0.45 seconds; the box does not move or scroll. The dimming over the box SHALL fade in and out over the same time.

#### Scenario: Start and end of the movement (checked on the pure function)
- **WHEN** the frame of the movement is computed for a tab at left 100, top 600, width 160 and a card at rest at left 400, top 100, width 512, at progress 0, 0.5 and 1
- **THEN** at 0 the card is moved by (−300, 500) and scaled by 0.3125 (the tab's width over the card's), at 0.5 moved by (−150, 250) and scaled by 0.65625, at 1 not moved and at scale 1

#### Scenario: Forward (manual)
- **WHEN** a card is opened from a tab, closed with Back, and Forward is pressed
- **THEN** the card slides out of its tab again; manual step in `docs/manual-steps.md`

#### Scenario: Phone (manual)
- **WHEN** at 360 pixels wide a tab is clicked, then the area outside the card is clicked, for a short recipe and for the recipe with many ingredients
- **THEN** the card slides out of its tab and back in, and the tall card still scrolls inside once at rest; manual step in `docs/manual-steps.md`

### Requirement: Card closing animation
When a card closes (Back, a click outside, Escape), it SHALL slide back into the box: the same movement in reverse, ending at its tab's place, wherever the tab is at that moment (also when the tab is outside the viewport).

#### Scenario: Slide out and back (manual)
- **WHEN** at 1280 pixels wide a tab in the middle of the viewport is clicked, then Back is pressed; then a tab is clicked, the area outside the card is clicked; then a tab is clicked and Escape is pressed
- **THEN** each time the card rises from its tab and grows to its place over the box while the dimming fades in, and on closing shrinks back into its tab while the dimming fades out; the box does not move; the address, history and focus behave as in "Card opening", "Card closing by click outside or Escape" and "Card closing by Back"; manual step in `docs/manual-steps.md`

### Requirement: Card animation turned round
A movement interrupted by the opposite one (closing while the card is still sliding out, reopening while it slides back) SHALL turn round from where the card is, with no jump. While the card moves it keeps its content (the closing card still shows its recipe).

#### Scenario: Turned round (manual)
- **WHEN** a tab is clicked and Escape is pressed while the card is still sliding out
- **THEN** the card goes back into its tab from where it was, with no jump; manual step in `docs/manual-steps.md`

### Requirement: Card at rest on arrival
The card SHALL NOT move when the page is arrived at with a card open (`/schedario#<id>` opened directly or reloaded, Back or Forward from another page): it is shown at rest at once, like the box. Closing it afterwards slides it back into its tab.

#### Scenario: When the card moves (checked on the pure function)
- **WHEN** the duration of the movement is computed for a card opened after the page is shown, a card open on arrival, and each of them with reduced motion
- **THEN** it is 450 milliseconds for the first, 0 for the second, and 0 for both with reduced motion

#### Scenario: Arrival with a card open (manual)
- **WHEN** `/schedario#<id>` of a recipe filed under `Z` is opened in a new tab and then the area outside the card is clicked
- **THEN** the card is shown at rest at once, with no movement; after the click it slides back towards its tab (leaving the viewport when the tab is below it); manual step in `docs/manual-steps.md`

### Requirement: Card page leaving without movement
Leaving the page while a card is open (a link in the card, Back or Forward to another page) SHALL show the next page at once, with no movement.

#### Scenario: Leaving the page (manual)
- **WHEN** a card is opened from a tab and its "Vai alla ricetta" link is clicked
- **THEN** the recipe page shows at once, with no movement of the card; manual step in `docs/manual-steps.md`

### Requirement: Card reduced motion
When the device asks for reduced motion (`prefers-reduced-motion: reduce`, ADR 0003), nothing SHALL move or fade: the card and the dimming appear and disappear at once, in the same cases.

#### Scenario: Reduced motion (manual)
- **WHEN** reduced motion is emulated (DevTools, Rendering, `prefers-reduced-motion: reduce`), a tab is clicked, then Escape is pressed
- **THEN** the card and the dimming appear at once at rest and disappear at once, with no movement or fade; manual step in `docs/manual-steps.md`

### Requirement: Card index box and scroll
The page SHALL show the box of index cards seen from above, the dividers and the recipe tabs standing in it from `A` at the top to `Z` at the bottom, in the paper cookbook look of ADR 0003 (the custom properties of `src/app.css`). The page scrolls vertically in the normal way (mouse wheel, finger), with no scroll effect.

#### Scenario: Box and scroll (manual)
- **WHEN** `/schedario` is opened at 1280 pixels wide with recipes under several letters and scrolled with the mouse wheel
- **THEN** it reads as a box of index cards seen from above, in a plain wood-coloured frame with a plain light cream inside (no pattern), the inside lighter than the chest drawing's cream and still distinct from the page background; dividers `A` to `Z` from top to bottom with each recipe's tab, its index part in bold, coloured by diet like its card; the page scrolls normally with no effect; manual step in `docs/manual-steps.md`

### Requirement: Card index box colours
The box SHALL be a plain wood-coloured frame (`--box-wood`, `#775438`, the wood of the chest drawing of the home, capability `cookbook-home`, "Box drawing layers") around a plain, light cream inside (`--box-cream`, `#efe4cf`, chosen by the human), with no pattern, texture or lines. The two colours are custom properties defined once in `src/app.css`; the rules of the box use them through `var(--box-…)` and write no colour value.

#### Scenario: Box colours defined once
- **WHEN** `src/app.css` and `src/routes/schedario/+page.svelte` are read
- **THEN** `src/app.css` defines `--box-wood: #775438` and `--box-cream: #efe4cf`, the page's box uses `var(--box-wood)` for its frame and `var(--box-cream)` for its inside, and the rules of the box (its frame and inside) write no `#…` or `rgb(…)` colour value; other rules of the page, such as the dimming `--dim`, are not concerned

#### Scenario: Text readable on the inside
- **WHEN** the colours of `src/app.css` are read
- **THEN** the contrast between `--color-ink` and `--box-cream` is at least 4.5:1

### Requirement: Divider tab position
The tab of each divider SHALL be shifted horizontally by a fraction of the travel (the divider's width minus the tab's width) equal to the letter's index in `A`–`Z` divided by 25: `A` flush with the left edge, `Z` flush with the right edge, and the same distance between the tabs of consecutive letters. The travel SHALL come from the layout, with no fixed maximum shift.

#### Scenario: Fraction of each letter
- **WHEN** `/schedario` is requested
- **THEN** the divider `A` carries the fraction 0, `B` 1/25, `N` 13/25 and `Z` 1, and every fraction is the previous one plus 1/25

#### Scenario: Other letter
- **WHEN** the helper that gives the fraction receives a character not in `A`–`Z`
- **THEN** it returns 0 (tab at the left edge)

#### Scenario: Tabs spread across the divider (manual)
- **WHEN** `/schedario` is opened at 360 and at 1280 pixels wide
- **THEN** the tab of `A` touches the left end of its divider's line and the tab of `Z` its right end, the tabs in between go from left to right with equal steps, and no tab leaves the divider or makes the page scroll sideways; manual step in `docs/manual-steps.md`

#### Scenario: Follows the width (manual)
- **WHEN** the window is resized from 1280 to 360 pixels while `/schedario` is open
- **THEN** `A` stays at the left end and `Z` at the right end, with equal steps between, with no reload

### Requirement: Card link colour
The text of the link "Vai alla ricetta →" SHALL be the dark shade of the card's colour (`--accent-ink`): that of the recipe's diet, or the red one with a missing ingredient. Its contrast on the card's soft colour (`--accent-soft`) SHALL be at least 4.5:1 for each of the three diets and for the red.

#### Scenario: Link colour
- **WHEN** the styles of the recipe card are read
- **THEN** the colour of the link to the recipe is `var(--accent-ink)`

#### Scenario: Contrast for the three diets
- **WHEN** `--diet-<code>-ink` and `--diet-<code>-soft` of each of the three diets are read from `src/app.css` and the WCAG contrast ratio of the first on the second is computed
- **THEN** each ratio is at least 4.5

### Requirement: Card incomplete allergens warning
When ingredients of the recipe, deleted ones aside, have allergens not stated, the index card SHALL show, in the place of the allergens (after their line, if any), the same warning as the recipe page, with the same names in the same order.

#### Scenario: Card of an incomplete recipe
- **WHEN** a recipe uses one ingredient with `milk` and "Sale", not stated
- **THEN** its card lists "Latte" under "Allergeni", then "Allergeni incompleti: non indicati per Sale.", then the link "Vai alla ricetta"

#### Scenario: Complete recipe
- **WHEN** every ingredient has allergens or is declared without
- **THEN** the card has no "Allergeni incompleti"

