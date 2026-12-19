## ADDED Requirements

### Requirement: Photos in git
Photos SHALL be in git, in `content/photos/` (the photos folder), in the subfolders `recipes/` and `ingredients/`. The photo of a recipe or ingredient is the file whose name without extension is its id and whose extension is `.jpg`, `.jpeg`, `.png` or `.webp` (compared ignoring case); the import turns it into `<id>.webp` (capability `content-import`). A photo is optional, and the YAML files have no `photo` field. After the import the `photo` column holds the name of the photo file with its extension (`spaghetti.webp`), or null.

#### Scenario: Recipe with a photo
- **WHEN** `content/recipes/lasagne.yaml` and `content/photos/recipes/lasagne.webp` exist
- **THEN** after the import the recipe has `photo` `lasagne.webp`

#### Scenario: Photo in another format
- **WHEN** `content/recipes/lasagne.yaml` and `content/photos/recipes/lasagne.jpg` exist
- **THEN** after the import the recipe has `photo` `lasagne.webp` and `lasagne.jpg` no longer exists

#### Scenario: No photo
- **WHEN** an ingredient file has no file with its id in `content/photos/ingredients/`, or `content/photos/` does not exist
- **THEN** its `photo` is null and no error is reported

#### Scenario: Photos are in git
- **WHEN** a photo is added to `content/photos/recipes/`
- **THEN** `git status` lists it as a new file (it is not ignored)

#### Scenario: Existing photos moved
- **WHEN** the repository is checked out
- **THEN** the 3 photos that were in `data/photos/` are tracked under `content/photos/recipes/` or `content/photos/ingredients/`, each a `.webp` of at most 1200 px on the longest side and at most 409 600 bytes, and a first import leaves them unchanged

#### Scenario: Templates name the new place
- **WHEN** the text of the templates and of the ingredient files is read
- **THEN** the photo place they give is `content/photos/recipes/<id>` or `content/photos/ingredients/<id>` and none mentions `data/photos`

## MODIFIED Requirements

### Requirement: Configurable paths
The content folder SHALL come from the environment variable `CONTENT_PATH` (default `content`) and the photos folder from `PHOTOS_PATH` (default `content/photos`), both relative to the project root when not absolute, as `DATABASE_PATH` is.

#### Scenario: Custom paths
- **WHEN** the import runs with `CONTENT_PATH` and `PHOTOS_PATH` pointing to other folders
- **THEN** it reads only those folders

#### Scenario: Default photos folder
- **WHEN** `PHOTOS_PATH` is unset
- **THEN** the photos folder is `content/photos`

## REMOVED Requirements

### Requirement: Photos
**Reason**: Photos are no longer outside git; replaced by "Photos in git" (ADR 0004).
**Migration**: Move `data/photos/` to `content/photos/`; the import converts each photo to `<id>.webp`.
