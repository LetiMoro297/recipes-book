## ADDED Requirements

### Requirement: Author of a saved recipe
The server SHALL set the `author` of a recipe saved from the site to the first name of the signed-in user, never taking it from the request: the given name Google sent at the last sign-in; without one, the first word of the user's name. A value that is empty or contains `@` is not usable; with neither usable, the author SHALL be `Utente senza nome`.

#### Scenario: Given name from Google
- **WHEN** a user who signed in with the given name `Maria Grazia` and the name `Maria Grazia Rossi` saves a recipe
- **THEN** the recipe has `author` `Maria Grazia`

#### Scenario: No given name
- **WHEN** a user with no stored given name and the name `Anna Rossi` saves a recipe
- **THEN** the recipe has `author` `Anna`

#### Scenario: Forged author
- **WHEN** the posted draft of a user with the given name `Anna` also has `author: 'Qualcun altro'`
- **THEN** the recipe has `author` `Anna`

#### Scenario: No usable name
- **WHEN** a user with no stored given name and the name `anna@example.com` saves a recipe
- **THEN** the recipe has `author` `Utente senza nome`
