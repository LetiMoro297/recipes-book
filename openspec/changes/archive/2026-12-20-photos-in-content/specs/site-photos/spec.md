## MODIFIED Requirements

### Requirement: Photo route
The app SHALL serve the photo of a recipe at `GET /foto/ricette/<id>` and the photo of an ingredient at `GET /foto/ingredienti/<id>`. The file is the one named by the `photo` column of the recipe or ingredient with that id, taken from `<PHOTOS_PATH>/recipes/` respectively `<PHOTOS_PATH>/ingredients/` (`PHOTOS_PATH` default `content/photos`, read on every request), with no other copy of it. The answer is HTTP 200 with the bytes of the file, a `Content-Type` from the file extension compared ignoring case (`.jpg` and `.jpeg`: `image/jpeg`; `.png`: `image/png`; `.webp`: `image/webp`), a `Content-Length` and `X-Content-Type-Options: nosniff`; it SHALL NOT be cached without revalidation (`Cache-Control: no-cache`), because a photo can be replaced under the same name.

#### Scenario: Recipe photo
- **WHEN** the recipe `pasta` has `photo` = `pasta.jpg` and the file `<PHOTOS_PATH>/recipes/pasta.jpg` exists, and `GET /foto/ricette/pasta` is requested over HTTP
- **THEN** the answer is HTTP 200 with `Content-Type: image/jpeg` and exactly the bytes of the file

#### Scenario: Ingredient photo of the same id
- **WHEN** a recipe and an ingredient both have the id `aglio`, each with its own photo file
- **THEN** `/foto/ricette/aglio` serves the file of the recipes folder and `/foto/ingredienti/aglio` the file of the ingredients folder

#### Scenario: Content types
- **WHEN** photos are named `a.png`, `b.webp`, `c.jpeg` and `d.JPG`
- **THEN** they are served as `image/png`, `image/webp`, `image/jpeg` and `image/jpeg`

#### Scenario: Served from the tracked folder
- **WHEN** the import has run on a project whose `PHOTOS_PATH` is unset and `content/photos/recipes/pasta.webp` exists, and `GET /foto/ricette/pasta` is requested over HTTP
- **THEN** the answer is HTTP 200 with `Content-Type: image/webp` and exactly the bytes of `content/photos/recipes/pasta.webp`
