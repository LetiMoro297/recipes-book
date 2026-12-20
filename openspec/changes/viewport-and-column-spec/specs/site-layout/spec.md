## ADDED Requirements

### Requirement: Viewport meta tag
Both HTML shells, `src/app.html` and `src/error.html`, SHALL declare `<meta name="viewport" content="width=device-width, initial-scale=1">`, so that a phone shows the page at its own width and not zoomed out.

#### Scenario: Tag in both shells
- **WHEN** `src/app.html` and `src/error.html` are read
- **THEN** each contains a `meta` element named `viewport` whose content is `width=device-width, initial-scale=1`; checked in a unit test

### Requirement: Centred content column
On a wide screen the content of every page SHALL sit in one column of limited width, centred horizontally, defined once in the shared stylesheet (`src/app.css`) by the `.page` class and not per page.

#### Scenario: Column rule in the shared styles
- **WHEN** the global stylesheet and the shared layout are read
- **THEN** the `.page` rule has a `max-width` and automatic left and right margins, and `src/routes/+layout.svelte` gives the class `page` to its `main` element; checked in a unit test
