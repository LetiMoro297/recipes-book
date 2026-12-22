## MODIFIED Requirements

### Requirement: Photo inbox
A photo not uploaded on the site (capability `site-add-wizard`) SHALL be dropped by the human in the photo inbox, `data/photos/`, in the subfolders `recipes/` and `ingredients/`, as `<id>.<ext>` with `<ext>` `.jpg`, `.jpeg`, `.png` or `.webp` (ignoring case). The inbox is git-ignored and never changed by the import or by the site; the import writes the shrunk photo to `content/photos/` (capability `content-import`).

#### Scenario: Inbox is ignored
- **WHEN** `data/photos/recipes/lasagne.jpg` is created
- **THEN** `git status` does not list it

#### Scenario: No inbox
- **WHEN** the folder `data/photos/` does not exist and the import runs
- **THEN** no error is reported
