## REMOVED Requirements

### Requirement: Look
**Reason**: it required system fonts only, nothing from another origin and a page readable at 360 pixels, which are the removed ADR 0003 decisions. The rest is re-stated as "Page look": OpenSpec cannot drop a scenario from a modified requirement, so the requirement is renamed.
**Migration**: "Page look".

## ADDED Requirements

### Requirement: Page look
The page SHALL follow the paper cookbook look of ADR 0003: it SHALL use the custom properties of `src/app.css` (palette, fonts, diet colours) instead of repeating colour values. The visually hidden text utility `.sr-only` SHALL be defined once, in `src/app.css`, and used by both the ingredient and the recipe page.

#### Scenario: One definition of the hidden text style
- **WHEN** `src/app.css` and the pages are read
- **THEN** `.sr-only` is defined in `src/app.css` and in no page component

#### Scenario: Look and layout (manual)
- **WHEN** the page is opened at 1280 pixels wide
- **THEN** it has the cream background, warm brown text and serif heading of the site, and the ingredients and the servings control are readable and usable; manual step in `README.md`

## MODIFIED Requirements

### Requirement: Page order
The page SHALL present these parts, in this order from top to bottom: the back link (capability `site-layout`); the photo; the course with the diet badge; the title and the description; the difficulty; the times; the source; the allergens; the ingredients with the servings control; the tools; the steps; the notes. A part that the requirements below say is not shown leaves no heading, label or empty space behind.

#### Scenario: Full recipe
- **WHEN** a recipe with a photo, a description, a cooking time, a source, notes, an ingredient with allergens, two tools and two steps is requested over HTTP
- **THEN** in the HTML the back link, the photo, the course, the `h1`, the description, the difficulty, the times, the source, the allergens, the "Ingredienti" heading with the "Persone" control, the "Strumenti" heading, the "Procedimento" heading and the notes appear in this order

### Requirement: Photo
The page SHALL show the recipe's photo at the top, as an image whose source is `photoPath('recipes', …)`, cropped to a landscape 4:3 frame (`object-fit: cover`), with the recipe title as its alternative text. A recipe without photo SHALL show a decorative placeholder in the same frame, drawn with CSS or inline SVG, hidden from assistive technology, with no `img` element.

#### Scenario: With a photo
- **WHEN** the recipe `pasta` has a photo and its page is requested
- **THEN** the HTML has an `img` with `src="/foto/ricette/pasta"` and the recipe title as `alt`, and that URL answers HTTP 200

#### Scenario: Without a photo
- **WHEN** the recipe `torta` has no photo and its page is requested
- **THEN** the HTML has no `img` element and has the placeholder (hidden from assistive technology)

#### Scenario: Landscape crop (manual)
- **WHEN** a landscape and a portrait photo are put on two recipes and their pages are opened at 360 and 1280 pixels wide
- **THEN** both photos are shown in a 4:3 landscape frame, filling it and cropped; manual step in `README.md`
