## MODIFIED Requirements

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

### Requirement: No public photo files
The build SHALL NOT contain the photos of recipes and ingredients, so that they can only be reached through the photo route.

#### Scenario: Build output
- **WHEN** `npm run build` has run with photos in `tests/fixtures/content/photos/`
- **THEN** no file of the build output has the bytes of any of those photos, or contains them encoded as base64
