## ADDED Requirements

### Requirement: Author of a saved recipe
The server SHALL set the `author` of a recipe saved from the site to the name of the signed-in user, never taking it from the request. A name that is empty or contains `@` (Google gives the email when it has no name) SHALL be stored as `Utente senza nome`, so that no email becomes an author.

#### Scenario: Name of the user
- **WHEN** the user named `Anna Rossi` saves a recipe
- **THEN** the recipe has `author` `Anna Rossi`

#### Scenario: Forged author
- **WHEN** the posted draft also has `author: 'Qualcun altro'`
- **THEN** the recipe has the signed-in user's name

#### Scenario: No name
- **WHEN** a user whose stored name is `anna@example.com` saves a recipe
- **THEN** the recipe has `author` `Utente senza nome`
