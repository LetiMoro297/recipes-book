# yaml-backup Specification

## Purpose
Keeps a readable copy of the content outside the database: a weekly one-way export to the `backup` branch of this repository, with nothing about accounts.
## Requirements
### Requirement: Backup schedule
A GitHub Actions workflow SHALL run the backup once a week and when started by hand, always with the code of `master`. It SHALL need only `contents: write` and the settings `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and `D1_DATABASE_ID`. Runs SHALL not overlap.

#### Scenario: Triggers
- **WHEN** the workflow file is read
- **THEN** it has a weekly `schedule` and `workflow_dispatch`, no other trigger, checks out `master`, sets `contents: write` and a concurrency group

#### Scenario: Missing settings
- **WHEN** the backup runs without one of the three settings
- **THEN** it exits non-zero naming it, contacts nothing and pushes nothing

### Requirement: Exported content
A backup SHALL hold every recipe and ingredient of the database as `recipes/<id>.yaml` and `ingredients/<id>.yaml`, and the lists as `ingredient-categories.yaml`, `courses.yaml`, `tools.yaml` and `units.yaml`, with the field names of the content files (capability `content-files`). Each recipe SHALL also have its `author`.

#### Scenario: Every field
- **WHEN** a database has a recipe with groups, tools, a link, notes and an author, and an ingredient with months, origin and allergens
- **THEN** their files hold those values, in the stored order of lines, steps, tools and origin, and the lists hold every entry, categories and courses in display order, units with their plural

#### Scenario: Same content
- **WHEN** the exported YAML files of a database with at least one entry in each list, without the `author` lines, are imported into an empty database
- **THEN** its content rows, photos aside, equal those of the exported database, `author` and the numbers of the positions aside: the order is the same, without the gaps that deleting or merging list entries leaves

### Requirement: Photos in both formats
Each stored photo SHALL be exported as both `photos/<recipes|ingredients>/<id>.webp` and `<id>.jpg`. The file of the stored format SHALL hold the stored bytes; the other SHALL be converted from them, transparency becoming white in the JPEG. An item without a photo SHALL have neither.

#### Scenario: One WebP and one JPEG photo
- **WHEN** a recipe stores a WebP photo and another a JPEG photo
- **THEN** each has both files, each a valid image of its format with the same width and height, and the stored format is byte for byte the stored one

### Requirement: Nothing about accounts
The backup SHALL read only the content tables: no email, user, session, invite or activity entry SHALL appear in any file or commit message of the backup branch.

#### Scenario: Database with users
- **WHEN** the database has users with emails, sessions, invites and activity, and is backed up
- **THEN** no file or commit of the branch contains any of those emails, user names beyond the recipes' `author`, or invite recipients

### Requirement: Backup branch
The export SHALL be committed on `backup`, a branch that holds only the backup: created without history of the code if missing, never force-pushed. Each commit SHALL mirror the database, removing files of content no longer there; no commit SHALL be made when nothing changed. No other branch SHALL change.

#### Scenario: First run
- **WHEN** the remote has no `backup` branch
- **THEN** after the run it has one, with a single parentless commit holding only the exported files, and the other branches are unchanged

#### Scenario: Nothing changed
- **WHEN** the backup runs twice on the same database
- **THEN** the second run succeeds and adds no commit

#### Scenario: Added and removed content
- **WHEN** a recipe is added and another removed between two runs
- **THEN** the second run adds one commit after the first, with the new files and without the removed ones

### Requirement: Failed backup
A backup that cannot read the database, convert a photo or push SHALL fail the workflow and leave the remote unchanged. A database with no recipe and no ingredient SHALL be treated as a failure, so an emptied database does not empty the backup.

#### Scenario: Empty database
- **WHEN** the backup runs on a migrated database with no recipe and no ingredient, after an earlier successful run
- **THEN** it exits non-zero and the `backup` branch is unchanged

#### Scenario: Broken photo
- **WHEN** a stored photo is not a readable image
- **THEN** the run exits non-zero naming its item and the remote is unchanged

### Requirement: Backup leaves the database as it is
The backup SHALL write nothing to the database. No npm script SHALL run it.

#### Scenario: Read only
- **WHEN** the backup runs
- **THEN** every table has the same rows before and after, and `package.json` has no script for it

### Requirement: Allergen declaration exported
An ingredient declared free of allergens SHALL be exported with `allergens: [none]`; one with allergens not stated SHALL have no `allergens` field.

#### Scenario: The three states
- **WHEN** ingredients with `milk`, declared without allergens and not stated are backed up, and the files imported into an empty database
- **THEN** the files have `allergens: [milk]`, `allergens: [none]` and no `allergens`, and the imported ingredients are in the same three states

### Requirement: Photo removed during a backup
A photo removed from the site after the backup has listed it and before it has read it SHALL be left out, without failing the run.

#### Scenario: Removed in between
- **WHEN** a recipe is listed with a photo and the photo's row is gone when it is read
- **THEN** the backup succeeds, with the recipe's file and no photo file for it

### Requirement: Deleted ingredients exported
The backup SHALL export a deleted ingredient as its ingredient file with `deleted: true`, so that the exported folder loads with the same content.

#### Scenario: Round trip
- **WHEN** a database with a deleted ingredient used by a recipe is exported and the folder is loaded into an empty database
- **THEN** the load succeeds, the ingredient is deleted there too and the recipe's lines are the same

