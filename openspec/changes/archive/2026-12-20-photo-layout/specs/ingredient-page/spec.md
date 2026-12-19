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
- **THEN** both photos are shown in a square, filling it and cropped; manual step in `README.md`
