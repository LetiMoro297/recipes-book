## ADDED Requirements

### Requirement: Photo inbox
The human SHALL drop photos in the photo inbox, `data/photos/`, in the subfolders `recipes/` and `ingredients/`, as `<id>.<ext>` with `<ext>` `.jpg`, `.jpeg`, `.png` or `.webp` (ignoring case). The inbox is git-ignored and never changed by the import; the import writes the shrunk photo to `content/photos/` (capability `content-import`).

#### Scenario: Inbox is ignored
- **WHEN** `data/photos/recipes/lasagne.jpg` is created
- **THEN** `git status` does not list it

#### Scenario: No inbox
- **WHEN** the folder `data/photos/` does not exist and the import runs
- **THEN** no error is reported

## MODIFIED Requirements

### Requirement: Photo files in git
Photos SHALL be in git, in `content/photos/` (the photos folder), in the subfolders `recipes/` and `ingredients/`. The photo of a recipe or ingredient is the file whose name without extension is its id and whose extension is `.jpg`, `.jpeg`, `.png` or `.webp` (compared ignoring case); the import turns it into `<id>.webp` (capability `content-import`). A photo is optional, and the YAML files have no `photo` field.

#### Scenario: Recipe with a photo
- **WHEN** `content/recipes/lasagne.yaml` and `content/photos/recipes/lasagne.webp` exist
- **THEN** after the import the recipe has `photo` `lasagne.webp`

#### Scenario: Photo in another format
- **WHEN** `content/recipes/lasagne.yaml` and `content/photos/recipes/lasagne.jpg` exist
- **THEN** after the import the recipe has `photo` `lasagne.webp` and `lasagne.jpg` no longer exists

#### Scenario: Photos are in git
- **WHEN** a photo is added to `content/photos/recipes/`
- **THEN** `git status` lists it as a new file (it is not ignored)

#### Scenario: Existing photos moved
- **WHEN** the repository is checked out
- **THEN** the 3 photos that were in `data/photos/` are tracked under `content/photos/recipes/` or `content/photos/ingredients/`, each a `.webp` of at most 1200 px on the longest side and at most 400 000 bytes, and a first import leaves them unchanged

#### Scenario: Templates name the new place
- **WHEN** the text of the templates and of the ingredient files with a photo comment is read
- **THEN** the photo place they give is `data/photos/recipes/<id>` or `data/photos/ingredients/<id>` and none says to put the photo in `content/photos`

### Requirement: Configurable paths
The content folder SHALL come from the environment variable `CONTENT_PATH` (default `content`), the photos folder from `PHOTOS_PATH` (default `content/photos`) and the photo inbox from `PHOTOS_INBOX_PATH` (default `data/photos`), all relative to the project root when not absolute, as `DATABASE_PATH` is.

#### Scenario: Custom paths
- **WHEN** the import runs with `CONTENT_PATH`, `PHOTOS_PATH` and `PHOTOS_INBOX_PATH` pointing to other folders
- **THEN** it reads and writes only those folders

#### Scenario: Default photos folder
- **WHEN** `PHOTOS_PATH` is unset
- **THEN** the photos folder is `content/photos`

#### Scenario: Default photo inbox
- **WHEN** `PHOTOS_INBOX_PATH` is unset
- **THEN** the photo inbox is `data/photos`
