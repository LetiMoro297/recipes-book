# Spec Delta

## MODIFIED Requirements

### Requirement: Photo route paths
The app SHALL serve the photo of a recipe at `GET /foto/ricette/<id>` and the photo of an ingredient at `GET /foto/ingredienti/<id>`. The photo is the one named by the `photo` column of the recipe or ingredient with that id, among those of `content/photos/recipes/` respectively `content/photos/ingredients/` when the site was built.

#### Scenario: Recipe photo
- **WHEN** the repository's content is loaded and `GET /foto/ricette/pasta-aglio-olio` is requested over HTTP on the production build
- **THEN** the answer is HTTP 200 with `Content-Type: image/webp` and exactly the bytes of `content/photos/recipes/pasta-aglio-olio.webp`

#### Scenario: Served from the tracked folder
- **WHEN** the repository's content is loaded and the photo of every recipe and ingredient that has one is requested
- **THEN** each answer is HTTP 200 with exactly the bytes of its file

#### Scenario: Ingredient photo of the same id
- **WHEN** a recipe with the id `aglio` has `photo` = `aglio.webp`, and `content/photos/` has that file only under `ingredients/`
- **THEN** `/foto/ricette/aglio` answers HTTP 404 and `/foto/ingredienti/aglio` the photo of the ingredient

#### Scenario: Dev server
- **WHEN** the same recipe photo is requested on the server of `npm run dev`
- **THEN** the answer is HTTP 200 with the same bytes

### Requirement: Photo response
The answer SHALL be HTTP 200 with the bytes of the photo, `Content-Type: image/webp` and `X-Content-Type-Options: nosniff`; it SHALL NOT be cached without revalidation (`Cache-Control: no-cache`), because a photo can be replaced under the same name.

#### Scenario: Content types
- **WHEN** an existing photo is requested over HTTP
- **THEN** the answer has `Content-Type: image/webp`, `X-Content-Type-Options: nosniff` and `Cache-Control: no-cache`

### Requirement: Photo not found
The photo route SHALL answer HTTP 404 when the id is unknown, when the item has no photo (`photo` is null), when the photo named by the database is not in the build, and for any section other than `ricette` and `ingredienti`.

#### Scenario: Unknown id
- **WHEN** `GET /foto/ricette/nope` is requested and no recipe `nope` exists
- **THEN** the answer is HTTP 404

#### Scenario: No photo
- **WHEN** the recipe `torta` exists with `photo` null and `GET /foto/ricette/torta` is requested
- **THEN** the answer is HTTP 404

#### Scenario: File removed after the import
- **WHEN** the database says `pasta.webp` for a recipe and that file was removed from `content/photos/recipes/` before the build
- **THEN** `GET /foto/ricette/pasta` answers HTTP 404

#### Scenario: Other section
- **WHEN** `GET /foto/recipes/pasta` or `GET /foto/ricette` or `GET /foto/ricette/pasta/extra` is requested
- **THEN** the answer is HTTP 404

### Requirement: Photo route stays in its folder
The photo route SHALL answer only with a photo of the folder of its kind: the name stored in the database SHALL be looked up in the list of the photos of the build, and never used to make a path.

#### Scenario: Path traversal in the URL
- **WHEN** `GET /foto/ricette/..%2F..%2Fingredients%2Faglio`, `GET /foto/ricette/%2e%2e` and `GET /foto/ricette/..%2Fpackage.json` are requested over HTTP
- **THEN** every answer is HTTP 404 and none contains the bytes of any file

#### Scenario: Path traversal in the stored name
- **WHEN** the database holds `photo` = `../ingredients/aglio.webp` (or `/etc/hosts`, or `constructor`) for a recipe and its photo is requested
- **THEN** no photo is found (checked on the photo-reading function, since the import never stores such a name)
