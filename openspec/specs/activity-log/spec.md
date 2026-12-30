# activity-log Specification

## Purpose
Defines the log of who did what on the site, kept in the database for the owner to look up and never shown by the site.
## Requirements
### Requirement: Sign-ins are recorded
Every successful sign-in, the first one included, SHALL add one entry with the time and the user. A refused sign-in SHALL add none.

#### Scenario: Sign-ins
- **WHEN** a guest registers through an invite, signs out and signs in again
- **THEN** the log has two sign-in entries of that user, each with its time

#### Scenario: Refused
- **WHEN** a blocked user, or an unknown account without an invite, tries to sign in
- **THEN** the log has no new entry

### Requirement: Level changes and blocks are recorded
A change of level, a block and an unblock SHALL each add one entry with the time, who did it, the user concerned and, for a level, the new level. An action that changes nothing SHALL add none.

#### Scenario: Changes
- **WHEN** the owner sets "zoe" to `read`, blocks them and unblocks them
- **THEN** the log has three entries, in order, with the owner as author and "zoe" as concerned, the first with `read`

#### Scenario: Nothing changed
- **WHEN** the owner saves the level "zoe" already has, blocks a user already blocked, or aims at the owner or at an unknown id
- **THEN** the log has no new entry

### Requirement: The log is not shown
No page, page data or action of the site SHALL return log entries. Entries SHALL hold users by their id, without name or email.

#### Scenario: Owner's pages
- **WHEN** the log holds entries and the owner requests `/utenti` and its `__data.json`
- **THEN** neither contains any entry

#### Scenario: No personal data
- **WHEN** the columns of the log are read
- **THEN** none holds a name or an email

### Requirement: Added recipes are recorded
Every recipe added from the site SHALL add one entry with the time, the user who added it and the id of the recipe, written together with the recipe. A refused or failed save SHALL add none, and neither SHALL an ingredient, alone or created with a recipe.

#### Scenario: Recipe added
- **WHEN** "zoe" saves the recipe "Torta al limone" with a new ingredient
- **THEN** the log has one new entry, with "zoe" as author and `torta-al-limone`

#### Scenario: Nothing recorded
- **WHEN** a recipe is refused because its id exists, and an ingredient is added alone
- **THEN** the log has no new entry

### Requirement: Edited recipes are recorded
Every saved edit of a recipe SHALL add one entry with the time, the user who edited it and the id of the recipe, written together with the edit. A refused or failed edit SHALL add none.

#### Scenario: Recipe edited
- **WHEN** "zoe" saves an edit of the recipe `torta`
- **THEN** the log has one new entry, an edit, with "zoe" as author and `torta`

#### Scenario: Nothing recorded
- **WHEN** an edit is refused because of a wrong answer or of a concurrent save
- **THEN** the log has no new entry

### Requirement: Edited ingredients are recorded
Every saved edit of an ingredient SHALL add one entry with the time, the user who edited it and the id of the ingredient, written together with the edit. A refused or failed edit SHALL add none.

#### Scenario: Ingredient edited
- **WHEN** "zoe" saves an edit of the ingredient `aglio`
- **THEN** the log has one new entry, an ingredient edit, with "zoe" as author and `aglio`

#### Scenario: Nothing recorded
- **WHEN** an ingredient edit is refused because of a wrong answer or of a concurrent save
- **THEN** the log has no new entry

### Requirement: Deleted recipes are recorded
Every deleted recipe SHALL add one entry with the time, who deleted it and the id of the recipe, written together with the deletion. A refused or failed deletion SHALL add none. The earlier entries of that recipe SHALL stay.

#### Scenario: Recipe deleted
- **WHEN** the owner deletes the recipe `torta`, which the log says was added and edited
- **THEN** the log has one new entry, a deletion, with the owner as author and `torta`, and the earlier two are unchanged

#### Scenario: Nothing recorded
- **WHEN** a user who is not the owner tries to delete `torta`, or the owner posts the deletion of an unknown recipe
- **THEN** the log has no new entry

### Requirement: Deleted ingredients are recorded
Every deleted ingredient SHALL add one entry with the time, who deleted it and its id, written together with the deletion. A refused or failed deletion SHALL add none, and neither SHALL restoring it.

#### Scenario: Ingredient deleted
- **WHEN** the owner deletes `aglio`
- **THEN** the log has one new entry, an ingredient deletion, with the owner as author and `aglio`

### Requirement: Managed list entries are recorded
Every rename and every deletion of a course, category, unit or tool SHALL add one entry with the time, the owner, the list and the id of the entry, and for a replacement also the id of the entry that took its place, written together with the change. A refused or failed one, a rename that changes nothing and a move SHALL add none.

#### Scenario: Renamed, merged, deleted
- **WHEN** the owner renames the unit `fetta`, deletes the tool `pentolone` choosing `pentola` and deletes the unused course `secondo`
- **THEN** the log has three new entries by the owner: a rename with `units/fetta`, a deletion with `tools/pentolone>pentola` and a deletion with `courses/secondo`

#### Scenario: Nothing recorded
- **WHEN** a rename is refused as a duplicate, "Salva" is pressed with the name unchanged, a deletion is refused for lack of a replacement, and a course is moved
- **THEN** the log has no new entry

