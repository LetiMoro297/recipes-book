## MODIFIED Requirements

### Requirement: Blocked users
A blocked user SHALL be treated at every request as having no session, and at sign-in SHALL be refused with "Il tuo accesso è stato bloccato.", also with a valid invite, which stays unused. The owner SHALL never be treated as blocked, whatever the database says.

#### Scenario: Open session
- **WHEN** a user with a valid session is marked as blocked and then requests `/schedario`
- **THEN** the answer is a redirect to `/accesso`

#### Scenario: New sign-in
- **WHEN** a blocked user signs in with Google, with and without a valid invite
- **THEN** `/accesso` shows the message, there is no new session and the invite is still valid

#### Scenario: Owner marked as blocked
- **WHEN** the configuration names as owner a user marked as blocked, who signs in and then requests `/utenti`
- **THEN** they get a session and HTTP 200
