# site-photos Specification

## Purpose
Defines how the app serves the photos of recipes and ingredients that were in the repository when the site was built, safely, and how pages get the URL of a photo.

## Requirements

### Requirement: Photo URL helper
The code SHALL get the URL of a photo only through a shared function of `src/lib/urls.ts`, `photoPath(section, item)`, with `section` `recipes` or `ingredients` and `item` an object with the `id` and the `photo` of a recipe or ingredient row. It returns the path of the photo route for that item, or `undefined` when the item has no photo (`photo` null or undefined), so pages render an image only when there is one.

#### Scenario: With a photo
- **WHEN** `photoPath('recipes', { id: 'pasta', photo: 'pasta.jpg' })` and `photoPath('ingredients', { id: 'aglio', photo: 'aglio.png' })` are called
- **THEN** they return `/foto/ricette/pasta` and `/foto/ingredienti/aglio`

#### Scenario: Without a photo
- **WHEN** `photoPath('recipes', { id: 'torta', photo: null })` or with `photo` undefined is called
- **THEN** it returns `undefined`

### Requirement: Photo route paths
The app SHALL serve the photo of a recipe at `GET /foto/ricette/<id>` and the photo of an ingredient at `GET /foto/ingredienti/<id>`. The file is the one named by the `photo` column of the recipe or ingredient with that id, taken from `<PHOTOS_PATH>/recipes/` respectively `<PHOTOS_PATH>/ingredients/` (`PHOTOS_PATH` default `content/photos`, read on every request), with no other copy of it.

#### Scenario: Recipe photo
- **WHEN** the recipe `pasta` has `photo` = `pasta.jpg` and the file `<PHOTOS_PATH>/recipes/pasta.jpg` exists, and `GET /foto/ricette/pasta` is requested over HTTP
- **THEN** the answer is HTTP 200 with `Content-Type: image/jpeg` and exactly the bytes of the file

#### Scenario: Ingredient photo of the same id
- **WHEN** a recipe and an ingredient both have the id `aglio`, each with its own photo file
- **THEN** `/foto/ricette/aglio` serves the file of the recipes folder and `/foto/ingredienti/aglio` the file of the ingredients folder

#### Scenario: Served from the tracked folder
- **WHEN** the import has run on a project whose `PHOTOS_PATH` is unset and `content/photos/recipes/pasta.webp` exists, and `GET /foto/ricette/pasta` is requested over HTTP
- **THEN** the answer is HTTP 200 with `Content-Type: image/webp` and exactly the bytes of `content/photos/recipes/pasta.webp`

### Requirement: Photo response
The answer SHALL be HTTP 200 with the bytes of the file, a `Content-Type` from the file extension compared ignoring case (`.jpg` and `.jpeg`: `image/jpeg`; `.png`: `image/png`; `.webp`: `image/webp`), a `Content-Length` and `X-Content-Type-Options: nosniff`; it SHALL NOT be cached without revalidation (`Cache-Control: no-cache`), because a photo can be replaced under the same name.

#### Scenario: Content types
- **WHEN** photos are named `a.png`, `b.webp`, `c.jpeg` and `d.JPG`
- **THEN** they are served as `image/png`, `image/webp`, `image/jpeg` and `image/jpeg`

### Requirement: Photo not found
The photo route SHALL answer HTTP 404 when the id is unknown, when the item has no photo (`photo` is null), when the file named by the database is missing on disk, and for any section other than `ricette` and `ingredienti`.

#### Scenario: Unknown id
- **WHEN** `GET /foto/ricette/nope` is requested and no recipe `nope` exists
- **THEN** the answer is HTTP 404

#### Scenario: No photo
- **WHEN** the recipe `torta` exists with `photo` null and `GET /foto/ricette/torta` is requested
- **THEN** the answer is HTTP 404

#### Scenario: File removed after the import
- **WHEN** the database says `pasta.jpg` but the file was deleted from the folder
- **THEN** `GET /foto/ricette/pasta` answers HTTP 404

#### Scenario: Other section
- **WHEN** `GET /foto/recipes/pasta` or `GET /foto/ricette` or `GET /foto/ricette/pasta/extra` is requested
- **THEN** the answer is HTTP 404

### Requirement: Photo route stays in its folder
The photo route SHALL never answer with a file outside the folder of its kind: the id SHALL match the id format (lowercase letters, digits, hyphens) and the stored file name SHALL be a plain file name (no directory part), and the resolved path SHALL be inside the folder; otherwise it answers 404.

#### Scenario: Path traversal in the URL
- **WHEN** `GET /foto/ricette/..%2F..%2Fingredients%2Faglio`, `GET /foto/ricette/%2e%2e` and `GET /foto/ricette/..%2Fpackage.json` are requested over HTTP, with a secret file placed next to the photos folder
- **THEN** every answer is HTTP 404 and none contains the bytes of any file

#### Scenario: Path traversal in the stored name
- **WHEN** the database holds `photo` = `../../secret.txt` (or `/etc/hosts`, or `ingredients/aglio.jpg`) for a recipe, a file exists at that place, and its photo is requested
- **THEN** the answer is HTTP 404 (checked on the photo-reading function, since the import never stores such a name)
