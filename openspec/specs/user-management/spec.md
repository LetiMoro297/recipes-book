# user-management Specification

## Purpose
Defines how the owner sees the registered users on "Gestione utenti", changes their level, blocks and unblocks them.
## Requirements
### Requirement: List of users
`/utenti` SHALL list, under the heading "Utenti", every registered user with name and email: the owner first, then the others by name, ignoring case. The owner's row SHALL say "Proprietario" and have no controls.

#### Scenario: Rows
- **WHEN** the owner opens `/utenti` with the users "zoe", "Anna" (blocked) and the owner registered
- **THEN** the rows are the owner, "Anna", "zoe", each with its email; the owner's says "Proprietario" and has no form, and "Anna" is marked "Bloccato"

### Requirement: Changing a level
Each other user's row SHALL have a level control, showing the current level, with the choices "Solo lettura", "Lettura e aggiunta" and "Lettura, aggiunta e modifica", and a button "Salva". It SHALL work without JavaScript.

#### Scenario: Change
- **WHEN** the owner chooses "Solo lettura" for "zoe" and presses "Salva"
- **THEN** the page shows "Solo lettura" for "zoe", whose stored level is `read`

#### Scenario: Refused values
- **WHEN** the owner posts a level that is not one of the three
- **THEN** the answer is HTTP 400 and the level is unchanged

### Requirement: Blocking and unblocking
Each other user's row SHALL have a button "Blocca", or "Sblocca" for a blocked user. A blocked user SHALL stay listed, marked "Bloccato", with their level. What a block does is in `site-access` ("Blocked users"). The buttons SHALL work without JavaScript.

#### Scenario: Block
- **WHEN** the owner presses "Blocca" for a user with an open session, who then requests `/schedario`
- **THEN** the user is redirected to `/accesso`, and their row says "Bloccato" and offers "Sblocca"

#### Scenario: Unblock
- **WHEN** the owner presses "Sblocca" and the user signs in again
- **THEN** they enter with the level they had

### Requirement: Only the owner manages, and not the owner
The level and block actions SHALL answer HTTP 404 to a signed-in user who is not the owner. Aimed at the owner's own account they SHALL answer HTTP 400. Aimed at a user that does not exist they SHALL give no error. In all three cases nothing SHALL change.

#### Scenario: Another user
- **WHEN** a user of level `edit` posts a level change and a block
- **THEN** each answers HTTP 404 and the database is unchanged

#### Scenario: The owner as target
- **WHEN** a hand-built request of the owner asks to block the owner, or to set their level
- **THEN** the answer is HTTP 400 and the database is unchanged

#### Scenario: Unknown user
- **WHEN** the owner posts a block for an id no user has
- **THEN** the page shows no error and the database is unchanged

### Requirement: Readable on phone and computer
The list of users SHALL be part of the paper cookbook look, without overflow at 360 pixels, and each control SHALL have an accessible name that includes the user's name.

#### Scenario: Names of the controls
- **WHEN** the HTML of `/utenti` with the user "zoe" is read
- **THEN** the level control, "Salva" and "Blocca" of that row each have an accessible name containing "zoe"

#### Scenario: Look (manual)
- **WHEN** `/utenti` is opened at 360 and 1280 pixels with a long name and email
- **THEN** nothing overflows and the rows are easy to tell apart; manual step in `docs/manual-steps.md`

