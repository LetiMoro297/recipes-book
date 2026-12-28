# site-photos Specification

## Purpose
Defines how the app serves the photos of recipes and ingredients stored in the database, safely, and how pages get the URL of a photo.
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
The app SHALL serve the photo of a recipe at `GET /foto/ricette/<id>` and the photo of an ingredient at `GET /foto/ingredienti/<id>`. The bytes are those stored in the database for the recipe or ingredient with that id (capability `recipe-schema`); no file is read to answer.

#### Scenario: Recipe photo
- **WHEN** the synthetic data is loaded and `GET /foto/ricette/<id>` of a recipe with a photo is requested over HTTP on the production build
- **THEN** the answer is HTTP 200 with `Content-Type: image/webp` and exactly the bytes of `tests/fixtures/content/photos/recipes/<id>.webp`

#### Scenario: Served from the tracked folder
- **WHEN** the synthetic data is loaded and the photo of every recipe and ingredient that has one is requested
- **THEN** each answer is HTTP 200 with exactly the bytes of its file

#### Scenario: Photo that was not there at the build
- **WHEN** the site is already built, and a new database is loaded with a `PHOTOS_PATH` folder holding a `recipes/pasta.webp` of 400 000 bytes that is not in the repository
- **THEN** `GET /foto/ricette/pasta` answers HTTP 200 with exactly those bytes

#### Scenario: Ingredient photo of the same id
- **WHEN** a recipe and an ingredient both have the id `aglio` and only the ingredient has a stored photo
- **THEN** `/foto/ricette/aglio` answers HTTP 404 and `/foto/ingredienti/aglio` the photo of the ingredient

#### Scenario: Dev server
- **WHEN** the synthetic data is loaded and a recipe photo is requested on the server of `npm run dev`
- **THEN** the answer is HTTP 200 with exactly the bytes of its file

### Requirement: Photo response
The answer SHALL be HTTP 200 with the bytes of the photo (304 when unchanged, see "Photo revalidation"), the `Content-Type` of its real format (`image/jpeg` or `image/webp`) and `X-Content-Type-Options: nosniff`; only the user's browser may keep it, and never without revalidation (`Cache-Control: private, no-cache`), because a photo can be replaced under the same name and the site is closed.

#### Scenario: Content types
- **WHEN** a photo of the first load (WebP) and one added from the site (JPEG) are requested over HTTP
- **THEN** the answers have `Content-Type: image/webp` and `image/jpeg`, both with `X-Content-Type-Options: nosniff` and `Cache-Control: private, no-cache`

### Requirement: Photo not found
The photo route SHALL answer HTTP 404 when the id is unknown, when no photo is stored for that recipe or ingredient, and for any section other than `ricette` and `ingredienti`.

#### Scenario: Unknown id
- **WHEN** `GET /foto/ricette/nope` is requested and no recipe `nope` exists
- **THEN** the answer is HTTP 404

#### Scenario: No photo
- **WHEN** the recipe `torta` exists without a stored photo and `GET /foto/ricette/torta` is requested
- **THEN** the answer is HTTP 404

#### Scenario: File removed after the import
- **WHEN** a recipe's photo was loaded, its file is then removed from the photos folder and the site is built again
- **THEN** `GET /foto/ricette/<id>` still answers HTTP 200 with the loaded bytes

#### Scenario: Other section
- **WHEN** `GET /foto/recipes/pasta` or `GET /foto/ricette` or `GET /foto/ricette/pasta/extra` is requested
- **THEN** the answer is HTTP 404

#### Scenario: Path traversal in the URL
- **WHEN** `GET /foto/ricette/..%2F..%2Fingredients%2Faglio`, `GET /foto/ricette/%2e%2e` and `GET /foto/ricette/..%2Fpackage.json` are requested over HTTP
- **THEN** every answer is HTTP 404 and none contains the bytes of any file

### Requirement: No public photo files
The build SHALL NOT contain the photos of recipes and ingredients, so that they can only be reached through the photo route.

#### Scenario: Build output
- **WHEN** `npm run build` has run with photos in `tests/fixtures/content/photos/`
- **THEN** no file of the build output has the bytes of any of those photos, or contains them encoded as base64

### Requirement: Photo revalidation
A photo answer SHALL carry an `ETag` that depends only on the bytes of the photo. A request whose `If-None-Match` names the current one, also in its weak form (`W/"…"`), SHALL get HTTP 304 without a body, with that `ETag` and `Cache-Control: private, no-cache`.

#### Scenario: Unchanged photo
- **WHEN** a signed-in user requests a photo, then requests it again with `If-None-Match` set to the `ETag` received, as is or prefixed by `W/`
- **THEN** each second answer is HTTP 304 with an empty body, the same `ETag` and `Cache-Control: private, no-cache`

#### Scenario: Replaced photo
- **WHEN** the stored photo of an id is replaced by other bytes and it is requested with the former `ETag` in `If-None-Match`
- **THEN** the answer is HTTP 200 with the new bytes and a different `ETag`

#### Scenario: Visitor with a valid ETag
- **WHEN** a visitor requests a photo with its current `ETag` in `If-None-Match`
- **THEN** the answer is the HTTP 303 to `/accesso`, not 304

