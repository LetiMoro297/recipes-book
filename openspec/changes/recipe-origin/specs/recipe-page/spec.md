## RENAMED Requirements

- FROM: `### Requirement: Source and notes`
- TO: `### Requirement: Origin and notes`

## MODIFIED Requirements

### Requirement: Page order
The page SHALL present these parts, in this order from top to bottom: the back link (capability `site-layout`); the photo; the course with the diet badge; the title and the description; the difficulty; the times; the inventor; the link; the author; the allergens; the ingredients with the servings control; the tools; the steps; the notes. A part that the requirements below say is not shown leaves no heading, label or empty space behind.

#### Scenario: Full recipe
- **WHEN** a recipe with a photo, a description, a cooking time, an inventor, a link, notes, an ingredient with allergens, two tools and two steps is requested over HTTP
- **THEN** in the HTML the back link, the photo, the course, the `h1`, the description, the difficulty, the times, "Ideatore", "Link", "Autore", the allergens, the "Ingredienti" heading with the "Persone" control, the "Strumenti" heading, the "Procedimento" heading and the notes appear in this order

### Requirement: Origin and notes
The page SHALL show the recipe's author under the label "Autore"; its `source`, when present, under "Ideatore"; its `link`, when present, under "Link", as a link whose text is the address's host without `www.`, opening in a new tab with `rel="noopener noreferrer"`; its notes, when present, under "Note" at the bottom, after the steps, keeping line breaks. Without a value, its label is not shown.

#### Scenario: Both present
- **WHEN** a recipe has the author "Anna Rossi", the source "Nonna Maria", the link `https://www.example.com/ricette/pasta` and the notes "Si conserva due giorni."
- **THEN** the page shows "Ideatore" with "Nonna Maria", "Link" with a link to that address reading `example.com` (`target="_blank"`, `rel="noopener noreferrer"`), "Autore" with "Anna Rossi", and "Note" with the notes after the steps

#### Scenario: Both absent
- **WHEN** a recipe has no source, no link and no notes
- **THEN** the page shows "Autore" and the HTML contains none of "Ideatore", "Link", "Note" or "Fonte" as a label

### Requirement: Recipe page text escaping
All text from the content (title, description, source, link, author, notes, ingredient names and notes, tool names, steps) SHALL be shown on the recipe page as text: markup in it is escaped.

#### Scenario: Texts are text
- **WHEN** a recipe is titled `Pane & <burro>` with the description `<b>buono</b>`, the author `<i>Anna</i>`, a step `Mescolare <i>piano</i>` and an ingredient note `a <cubetti>`
- **THEN** the page shows them literally and the HTML contains them escaped (`&amp;`, `&lt;`), not as markup
