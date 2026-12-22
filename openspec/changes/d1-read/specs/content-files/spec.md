# Spec Delta

## ADDED Requirements

### Requirement: Content paths
The content folder SHALL come from the environment variable `CONTENT_PATH` (default `content`) and the photos folder from `PHOTOS_PATH` (default `content/photos`), both relative to the project root when not absolute, as `D1_STATE_PATH` is.

#### Scenario: Custom paths
- **WHEN** the import runs with `CONTENT_PATH` and `PHOTOS_PATH` pointing to other folders
- **THEN** it reads only those folders, and writes in neither

#### Scenario: Default photos folder
- **WHEN** `PHOTOS_PATH` is unset
- **THEN** the photos folder is `content/photos`

### Requirement: Final photos in git
Photos SHALL be in git, in `content/photos/` (the photos folder), in the subfolders `recipes/` and `ingredients/`, already in their final form: WebP, at most 1200 px on the longest side and 400 000 bytes. The photo of a recipe or ingredient is the file `<id>.webp`. A photo is optional, and the YAML files have no `photo` field.

#### Scenario: Recipe with a photo
- **WHEN** `content/recipes/lasagne.yaml` and `content/photos/recipes/lasagne.webp` exist
- **THEN** after the import the recipe has `photo` `lasagne.webp`

#### Scenario: Photos are in git
- **WHEN** a photo is added to `content/photos/recipes/`
- **THEN** `git status` lists it as a new file (it is not ignored)

#### Scenario: Existing photos in final form
- **WHEN** the photos of the repository are read
- **THEN** each is a WebP named `<id>.webp` of at most 1200 px on the longest side and at most 400 000 bytes, and this change modifies none of them

## REMOVED Requirements

### Requirement: Photo inbox
**Reason**: No photo is added until adding returns on the site.
**Migration**: None. Files already in `data/photos/` are left where they are and ignored.

### Requirement: Configurable paths
**Reason**: The photo inbox is removed, and the import no longer writes in the folders.
**Migration**: See "Content paths".

### Requirement: Photo files in git
**Reason**: The import no longer converts photos, so only final photos are accepted.
**Migration**: See "Final photos in git".
