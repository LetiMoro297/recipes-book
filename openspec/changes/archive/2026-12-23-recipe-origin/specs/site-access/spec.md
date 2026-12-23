## MODIFIED Requirements

### Requirement: Who can sign in
After a valid return from Google, a registered user SHALL be signed in, recognised by the Google account's permanent id and never by email, and their stored name, given name and email SHALL be updated. The owner SHALL be registered at the first sign-in. Anyone else SHALL be registered only with a valid invite (capability `invites`), or refused with "Per entrare serve un invito: chiedilo a chi gestisce il sito.".

#### Scenario: Registered user
- **WHEN** a registered user signs in with the same Google id and a changed email, name and given name
- **THEN** they are redirected to `/` with a session, there is still one user, and it has the new email, name and given name

#### Scenario: Owner's first sign-in
- **WHEN** the owner's email is `Owner@example.com` in the configuration and an unknown Google account with the verified email `owner@example.com` signs in without an invite
- **THEN** they are registered and signed in

#### Scenario: No invite
- **WHEN** an unknown Google account that is not the owner signs in without an invite
- **THEN** `/accesso` shows the message, and there is no new user or session

#### Scenario: Same email, other account
- **WHEN** an account with an unknown Google id and the email of a registered user who is not the owner signs in without an invite
- **THEN** it is refused
