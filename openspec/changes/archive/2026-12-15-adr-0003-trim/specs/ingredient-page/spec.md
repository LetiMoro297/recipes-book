## REMOVED Requirements

### Requirement: Look
**Reason**: it required system fonts only, nothing from another origin and a page readable at 360 pixels, which are the removed ADR 0003 decisions. The rest is re-stated as "Page look": OpenSpec cannot drop a scenario from a modified requirement, so the requirement is renamed.
**Migration**: "Page look".

## ADDED Requirements

### Requirement: Page look
The page SHALL follow the paper cookbook look of ADR 0003: it SHALL use the custom properties of `src/app.css` (palette, fonts, diet colours) instead of repeating colour values.

#### Scenario: Look and layout (manual)
- **WHEN** the page is opened at 1280 pixels wide
- **THEN** it has the cream background, warm brown text and serif heading of the site; manual step in `README.md`

## MODIFIED Requirements

### Requirement: Page order
The page SHALL present these parts, in this order from top to bottom: the back link (capability `site-layout`), the photo, the category with the diet badge, the name and the description, the cost, the season, the origin, the allergens, the recipes using the ingredient. A part that the requirements below say is not shown leaves no heading, label or empty space behind.

#### Scenario: Full ingredient
- **WHEN** an ingredient with a photo, a description, months, origin, allergens and one recipe is requested over HTTP
- **THEN** in the HTML the back link, the photo, the category, the `h1`, the description, the cost, the season, the origin, the allergens and the recipes section appear in this order

### Requirement: Photo
The page SHALL show the ingredient's photo at the top, as an image whose source is `photoPath('ingredients', …)`, cropped to a square (`object-fit: cover`), with the ingredient name as its alternative text. An ingredient without photo SHALL show a decorative placeholder in the same square, drawn with CSS or inline SVG, hidden from assistive technology, with no `img` element.

#### Scenario: With a photo
- **WHEN** the ingredient `aglio` has a photo and its page is requested
- **THEN** the HTML has an `img` with `src="/foto/ingredienti/aglio"` and `alt="Aglio"`, and that URL answers HTTP 200

#### Scenario: Without a photo
- **WHEN** the ingredient `olio` has no photo and its page is requested
- **THEN** the HTML has no `img` element and has the placeholder (hidden from assistive technology)

#### Scenario: Square crop (manual)
- **WHEN** a landscape and a portrait photo are put on two ingredients and their pages are opened at 360 and 1280 pixels wide
- **THEN** both photos are shown in a square, filling it and cropped; manual step in `README.md`
