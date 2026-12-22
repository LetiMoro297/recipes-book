# invites Specification

## Purpose

Defines the invite links, the only way for someone who is not the owner to register: how the owner makes, sees and revokes them, and how a guest uses one.

## Requirements

### Requirement: Making an invite
On `/utenti`, titled "Gestione utenti", the owner SHALL make an invite by writing who it is for (1 to 60 characters, spaces trimmed). The page SHALL then show, once, the link `<origin>/invito/<token>` with an unguessable token of at least 128 random bits. The database SHALL hold only a hash of the token. The page SHALL work without JavaScript.

#### Scenario: New invite
- **WHEN** the owner posts "Zia Carla"
- **THEN** the page shows a link with a token, and the token is nowhere in the database

#### Scenario: Shown once
- **WHEN** the owner opens `/utenti` again
- **THEN** "Zia Carla" is listed and the link is not shown

#### Scenario: Name refused
- **WHEN** the owner posts an empty name, only spaces, or 61 characters
- **THEN** the answer is HTTP 400, the page shows "Scrivi per chi è l'invito (al massimo 60 caratteri)." and there is no new invite

### Requirement: Open invites
`/utenti` SHALL list the invites that can still be used, soonest expiry first, each with who it is for, its expiry date in Italian and a "Revoca" button. With none it SHALL show "Nessun invito aperto.".

#### Scenario: Only the usable ones
- **WHEN** there is one valid invite, one expired, one revoked and one used
- **THEN** only the valid one is listed

#### Scenario: Empty
- **WHEN** there is no usable invite
- **THEN** the page shows "Nessun invito aperto."

### Requirement: Invite validity
An invite SHALL be valid for 7 days from its creation, for one registration, until the owner revokes it. Revoking one that no longer exists SHALL change nothing and give no error.

#### Scenario: Expired
- **WHEN** an unknown Google account signs in through an invite made more than 7 days before
- **THEN** it is refused as if it had no invite

#### Scenario: Revoked
- **WHEN** the owner revokes an invite, also after the guest has opened its page, and the guest then signs in
- **THEN** the guest is refused as if they had no invite

#### Scenario: Second person
- **WHEN** two unknown Google accounts sign in through the same invite, one after the other or at the same time
- **THEN** exactly one is registered and the other is refused

### Requirement: Invite page
`/invito/<token>` SHALL be open to visitors. For a valid invite it SHALL say that they are invited and offer "Accedi con Google", which starts the sign-in of `site-access` carrying the invite. For any other token it SHALL show "Questo invito non è più valido: chiedine uno nuovo." without the button. Opening the page SHALL NOT use up the invite. A signed-in user SHALL be redirected to `/`.

#### Scenario: Valid invite
- **WHEN** the page of a valid invite is requested three times with no cookie
- **THEN** each answers HTTP 200 with the button, and the invite is still valid

#### Scenario: Invalid invite
- **WHEN** the page is requested for an expired, revoked, used or made-up token
- **THEN** each answers HTTP 200 with the same message and no button

### Requirement: Registration through an invite
When an unknown Google account signs in through a valid invite, the site SHALL register it with its Google id, name and email, use up the invite and sign it in. The email of the account does not have to match anything. A user already registered SHALL be signed in without using up the invite.

#### Scenario: New user
- **WHEN** an unknown account signs in through a valid invite
- **THEN** it is redirected to `/` with a session, can open `/schedario`, gets HTTP 404 on `/utenti`, and the invite is no longer valid

#### Scenario: Already registered
- **WHEN** a registered user signs in through a valid invite
- **THEN** they get a session, no user is added and the invite is still valid
