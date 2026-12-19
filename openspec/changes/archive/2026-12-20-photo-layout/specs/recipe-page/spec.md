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
- **THEN** both photos are shown in a 4:3 landscape frame, filling it and cropped; manual step in `README.md`
