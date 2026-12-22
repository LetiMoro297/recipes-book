## Why

The site will go online for friends and family (ADR 0004), and only once it is closed behind accounts. Today anyone who reaches it sees everything.

## What Changes

- **BREAKING**: every page, photo and data request needs a session. A visitor without one is sent to the new sign-in page `/accesso`.
- Sign-in with a Google account (`openid email profile`); no password is stored.
- Registration only through an invite link made by the owner: single use, valid 7 days, revocable. A Google account without an invite is refused.
- The owner is the Google account whose email is set in the configuration; no invite needed.
- New owner-only page "Gestione utenti" (`/utenti`), for now only with the invites.
- "Esci" in the menu for everyone, "Gestione utenti" for the owner.
- A user marked as blocked in the database is refused at once, open sessions included.
- Configuration and secrets in a git-ignored `.env`, with a committed `.env.example`. Without them the site stays closed.
- ADR 0006 records why access works this way.

Out of scope:

- `user-roles`: levels, the list of users, blocking from the site, the activity log. Until then every user can only read: saving is suspended for everyone.
- `cloud-deploy`: publishing, the online secrets and the online redirect address.
- `d1-photos`: removing the photos from the public files of the build.
- Returning to the page first asked for after signing in (the user lands on the home); signing out of every device; other sign-in providers.

## Capabilities

### New Capabilities

- `site-access`: what is closed, sign-in with Google, sessions, the owner, blocked users, configuration.
- `invites`: making, listing, revoking and using invite links.

### Modified Capabilities

- `app-runtime`: the "no login" requirement goes; the start-up checks take the redirect to the sign-in page into account.
- `site-menu`: menu only for signed-in users, with "Esci" and, for the owner, "Gestione utenti".
- `site-add-wizard`: the pages of the flow are no longer open to every request.
- `site-photos`: photos may be kept only by the user's own browser.

## Impact

- Depends on `d1-read` (integrated). No new runtime dependency.
- `d1-photos` runs in parallel. Both add tables to `schema.ts` and a migration: see `design.md`, "Risks". Before the site is published both must be integrated.
- New: a server hook, routes `/accesso`, `/invito`, `/utenti`, `/esci`, three tables. Changed: the layout, the menu, `cloudflare.config.ts`, all e2e tests (they need a session), the documentation.
- The human creates a free Google OAuth client by hand (steps in `design.md`).
