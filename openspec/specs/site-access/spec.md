# site-access Specification

## Purpose

Defines who can use the site: everything is closed except the sign-in pages, users sign in with their Google account, and sessions, the owner and blocked users are checked at every request.
## Requirements
### Requirement: Closed site
Every request that reaches the site's code without a valid session SHALL be answered with a redirect (HTTP 303) to `/accesso`, whatever its path or method, and SHALL run no page code. The only exceptions are `/accesso`, `/accesso/google` and `/invito/<token>`. The static files of the build (scripts, styles, icons, manifest, service worker) stay public. Scenarios of other capabilities that request a page without saying who asks SHALL be read as made by a signed-in user.

#### Scenario: Pages and photos
- **WHEN** `/`, `/schedario`, `/ingredienti`, an existing recipe page, an existing ingredient page, `/aggiungi`, `/utenti`, an existing photo under `/foto/` and `/no-such-page` are requested with no cookie
- **THEN** each answers HTTP 303 with `Location: /accesso`, and no body contains the name of a recipe or an ingredient

#### Scenario: Page data
- **WHEN** `/schedario/__data.json` is requested with no cookie
- **THEN** the body is a redirect to `/accesso` and contains no recipe

#### Scenario: Actions
- **WHEN** a form is posted to `/utenti` and to `/aggiungi/ricetta/riepilogo?/save` with no cookie and the site's own `Origin`
- **THEN** each is redirected to `/accesso` and the database is unchanged

#### Scenario: Made-up session
- **WHEN** `/schedario` is requested with a session cookie holding a value the site never issued
- **THEN** the answer is HTTP 303 to `/accesso`

#### Scenario: Public files
- **WHEN** `/manifest.webmanifest`, an icon it lists and `/service-worker.js` are requested with no cookie
- **THEN** each answers HTTP 200

### Requirement: Sign-in page
`/accesso` SHALL show a page titled "Accedi" with one button, "Accedi con Google", that works without JavaScript. A signed-in user who opens it SHALL be redirected to `/`.

#### Scenario: Page
- **WHEN** `GET /accesso` is requested with no cookie
- **THEN** the answer is HTTP 200, the `<title>` is "Accedi – Ricettario collaborativo", the page has one `h1` "Accedi" and a form with the button "Accedi con Google"

#### Scenario: Already signed in
- **WHEN** a signed-in user requests `/accesso`
- **THEN** the answer is a redirect to `/`

### Requirement: Start of the Google sign-in
The button SHALL redirect to Google's authorization address, asking only for `openid email profile`, with the return address `<origin of the request>/accesso/google` and fresh random `state` and `nonce` values, tied to this browser for 10 minutes by an `HttpOnly` cookie.

#### Scenario: Redirect to Google
- **WHEN** the sign-in form is posted on `http://localhost:<port>`
- **THEN** the answer is HTTP 303 to `https://accounts.google.com/o/oauth2/v2/auth` with `response_type=code`, the configured `client_id`, `scope=openid email profile`, `redirect_uri=http://localhost:<port>/accesso/google`, a `state` and a `nonce`

#### Scenario: Fresh values
- **WHEN** the form is posted twice
- **THEN** the two `state` values differ and so do the two `nonce` values

### Requirement: Return from Google
`/accesso/google` SHALL accept a sign-in only when the `state` is the one of this browser, Google exchanges the code, and the identity it returns is issued by Google for this site, not expired, with the same `nonce` and a verified email. Otherwise it SHALL create no user and no session and SHALL redirect to `/accesso`, which shows "Accesso non riuscito. Riprova.".

#### Scenario: Refused answers
- **WHEN** the return address is requested with no `state` cookie, with a different `state`, with `error=access_denied`, or with a code Google refuses
- **THEN** each time the browser ends on `/accesso` with "Accesso non riuscito. Riprova.", and there is no new user or session

#### Scenario: Refused identities
- **WHEN** Google's answer (simulated in the test) has another `iss`, another `aud`, a past `exp`, another `nonce`, or `email_verified` false
- **THEN** each is refused in the same way

#### Scenario: No call without a valid state
- **WHEN** the `state` does not match
- **THEN** no request is made to Google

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

### Requirement: Session
A sign-in SHALL create a session of one year (365 days), held by a cookie with a random value that is `HttpOnly`, `SameSite=Lax`, valid for the whole site and `Secure` except on `http://localhost`. The database SHALL hold only a hash of that value. After one year, however much it is used, the session SHALL no longer be valid.

#### Scenario: Cookie and database
- **WHEN** a user signs in on an `https` address
- **THEN** the cookie has the attributes above and a 365-day duration, and its value appears nowhere in the database

#### Scenario: Expired session
- **WHEN** a request has the cookie of a session whose expiry has passed
- **THEN** the answer is a redirect to `/accesso`

### Requirement: Sign out
A signed-in user SHALL be able to sign out with a form posted to `/esci`. It SHALL delete the session from the database and the cookie from the browser, and redirect to `/accesso`.

#### Scenario: Old cookie is useless
- **WHEN** a user signs out and `/schedario` is then requested with the old cookie
- **THEN** the answer is a redirect to `/accesso`

#### Scenario: Not by a link
- **WHEN** a signed-in user requests `GET /esci`
- **THEN** the session is still valid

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

### Requirement: Owner
The owner SHALL be the signed-in user whose stored email equals, ignoring case, the one set in the configuration, checked at every request. Pages and actions reserved to the owner SHALL answer HTTP 404 to any other signed-in user.

#### Scenario: Another user
- **WHEN** a signed-in user who is not the owner requests `/utenti` and posts its forms
- **THEN** each answers HTTP 404 and the database is unchanged

#### Scenario: Owner changed
- **WHEN** the site restarts with another email in the configuration
- **THEN** the former owner gets HTTP 404 on `/utenti`, with the same session

### Requirement: Private answers
Every answer of the site's code SHALL forbid shared caches: `Cache-Control: private, no-store`, or `private, no-cache` for an answer that asks for `no-cache`.

#### Scenario: Headers
- **WHEN** a signed-in user requests `/schedario` and a visitor requests `/accesso`
- **THEN** both answers have `Cache-Control: private, no-store`

### Requirement: Access configuration
The Google client id, the Google client secret and the owner's email SHALL come from the environment variables `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `OWNER_EMAIL`, or from a git-ignored `.env` file listed in a committed `.env.example` without real values. When one is missing the site SHALL start and stay closed: `/accesso` shows "L'accesso non è ancora configurato." without the button, and nobody can sign in. The secret SHALL never reach the browser or the build output.

#### Scenario: Missing configuration
- **WHEN** the site runs with one of the three missing or empty
- **THEN** `GET /accesso` answers HTTP 200 with the message and no button, a posted sign-in form answers HTTP 503, and `/schedario` still redirects to `/accesso`

#### Scenario: File ignored by git
- **WHEN** `git check-ignore .env` and `git check-ignore .env.example` are run
- **THEN** only `.env` is ignored, and `.env.example` names the three variables

#### Scenario: Secret not in the build
- **WHEN** the site is built with `GOOGLE_CLIENT_SECRET` set to a known value
- **THEN** no file of the build output contains that value

### Requirement: Real sign-in works
The whole sign-in SHALL work with real Google accounts on `http://localhost:3000`.

#### Scenario: Owner and guest (manual)
- **WHEN** the human configures the Google client, signs in as the owner, makes an invite, opens it in a private window and signs in with another Google account
- **THEN** both see the recipes, and only the owner has "Gestione utenti"; manual step in `docs/manual-steps.md`

