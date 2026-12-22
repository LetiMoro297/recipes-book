## Context

See `proposal.md` for the motivation. Constraints: Workers runtime, at most 5 D1 calls per page, about 10 ms of CPU per request, no payment card, at most 10 users.

**Tried while planning**, in a throw-away copy of this project:

- A redirect from the `handle` hook closes pages, unknown paths and `__data.json`; static files are served without passing through it.
- `bindings.secret()` in `cloudflare.config.ts` reads `.env` or the environment, in the preview and in the dev server; in the preview the environment was seen to win over the file. A missing secret only gives a warning and is `undefined`. The value was not found in the build output.
- `event.url.origin` follows the address in use (`localhost` or `127.0.0.1`).

Not tried: a real sign-in with Google, and writing to the local D1 from a test while the server runs (reading does work).

## Goals / Non-Goals

**Goals:** closed by default, so a route added later is closed without anyone remembering it; little code; room for `user-roles`.

**Non-Goals:** support for other providers; access to the user's Google data after sign-in (no Google token is stored).

## Decisions

### 1. One guard, in the hook

`src/hooks.server.ts` reads the session, puts the user (`id`, `isOwner`) in `event.locals`, and redirects when there is none. The open routes are a short list of **route ids** (not paths, which can be written in several ways). It also sets the cache header, so the photo route, which `d1-photos` is rewriting, is not touched. A check in each page was the alternative: one forgotten page would be open.

Owner-only pages and actions call one shared check that answers 404. Every action calls it, not only the page load.

### 2. Google sign-in by hand

The standard server flow: redirect, code, one `POST` to `https://oauth2.googleapis.com/token`, then the claims of the ID token. It needs only `fetch` and Web Crypto, so no library (Auth.js, Better Auth and similar bring their own tables, pages and concepts for much more than one provider).

- The ID token comes straight from Google over HTTPS, authenticated with the client secret, so [Google's guide](https://developers.google.com/identity/openid-connect/openid-connect) lets us trust it without checking the signature. `iss` (`https://accounts.google.com` or `accounts.google.com`), `aud`, `exp`, `nonce` and `email_verified` are still checked.
- `state`, `nonce` and the invite token travel in one `HttpOnly`, `SameSite=Lax` cookie of 10 minutes, limited to `/accesso/google` and deleted on return. No table for sign-ins in progress. `Lax` is needed: the return from Google is a navigation from another site.
- The sign-in starts with a form `POST`, so SvelteKit's origin check covers it. The same function serves `/accesso` and `/invito/<token>`.
- Refusals redirect to `/accesso` with a short code in the query; the page maps the known codes to texts and ignores the rest, never printing the query.
- Unit tests replace `fetch`. No setting can point the site to another "Google": it would be a way in.

### 3. Tables

| Table | Columns |
|---|---|
| `user` | `id` integer key, `google_id` unique, `email`, `name`, `created_at`, `blocked_at` (null: not blocked) |
| `session` | `token_hash` key, `user_id` → `user` (cascade), `expires_at` |
| `invite` | `id` integer key, `token_hash` unique, `recipient`, `expires_at` |

- They go at the end of `schema.ts`, not in `contentTables`: users do not count as "content already loaded" and are not emptied with it.
- `user-roles` adds the level as a column with a default, and the activity log. Nothing is prepared for them here.
- Ownership is not stored: it is the comparison with `OWNER_EMAIL`, so changing the owner needs no data change.
- A used or revoked invite is deleted, so an invite that exists and has not expired is valid.

### 4. Tokens and sessions

Session and invite tokens are 32 random bytes in base64url; the database holds their SHA-256. A fast hash is enough for random values. Who reads the database or a backup cannot enter with it.

The session is read with one query joined to `user`, which also checks expiry and block: a block works at once, at the cost of one D1 call per request. Signed cookies without a table were the alternative: no call, but no immediate block. The session lasts one year (365 days, the human's decision; browsers such as Chrome cap a cookie at 400), fixed and not renewed: signing in again is one click. Each sign-in deletes the expired sessions.

The `Secure` attribute is left to SvelteKit's default, which drops it only on `http://localhost` (Safari refuses it there).

### 5. Using an invite

Registration is one D1 batch, which is a transaction: insert the user **only if** a valid invite with that hash exists, then delete the invite. A second person arriving at the same time finds no invite and inserts nothing. Whether it worked is read from the inserted row. Checking first and inserting after would let two people in.

### 6. Pages

- `/accesso`, `/invito/[token]`, `/utenti` are pages with form actions; `/accesso/google` and `/esci` are endpoints. Paths in `src/lib/urls.ts`, texts in `src/lib/labels.ts`.
- `/utenti` already has the name and address that `user-roles` will use; that change adds the users to it.
- A layout server load gives the layout `isOwner`, or nothing for a visitor. The menu receives it as a property.

### 7. End-to-end tests

The tests have no Google account: a helper in `e2e/support.ts` inserts a user and a session in the server's D1 and returns the cookie. `serve()` uses it for its `get`, the shared server through Playwright's `extraHTTPHeaders`. If a write is not seen by a running server, insert after the migrations and before the start. The three variables get fake values in `playwright.config.ts`. Return from Google is covered by unit tests on local D1.

### 8. Steps for the human (free, no card)

Task 5.1 puts them in `docs/google-login.md`. They can be done at any time; only the manual check needs them.

1. Open <https://console.cloud.google.com/auth/clients> with your Google account and create a project, for example "Ricettario". If a page offers a trial or asks for billing, skip it.
2. If asked to configure Google Auth first: app name "Ricettario collaborativo", your email as support and contact address, audience **External**. Add no logo and no scopes.
3. Create a client: type **Web application**, authorized redirect URI `http://localhost:3000/accesso/google`, exactly. Leave the JavaScript origins empty.
4. Copy the client ID and the client secret at once: Google shows the secret only at creation. If lost, add a new one on the client's page.
5. In the project folder copy `.env.example` to `.env` and fill in the ID, the secret and your Google email. Never commit it, and do not paste the secret in a chat.
6. Start the site and open `http://localhost:3000`, not `127.0.0.1`: the address must match the one registered. A new address can take from 5 minutes to a few hours to work.

The app can stay in "Testing": [Google says](https://support.google.com/cloud/answer/15549945?hl=en) that apps asking only for name, email and profile need no list of test users. `cloud-deploy` adds the online redirect URI.

## Risks / Trade-offs

- [`d1-photos` also generates a migration with the next number] → The second one to be integrated deletes its own migration and snapshot, merges `schema.ts` and runs `npm run db:generate` again. Local databases that ran the deleted migration are deleted.
- [Until `d1-photos` is integrated the build still has the photos as public files] → Nothing is published before `cloud-deploy`.
- [An invite link works for whoever has it] → Single use, 7 days, revocable; `user-roles` lets the owner block whoever got in.
- [Who controls the owner's Google account controls the site] → Accepted: the recommendation is two-step verification.
- [Google is down or the client is deleted] → Open sessions go on; new sign-ins fail with a message.
- [Deleting `data/d1` to reload the content also deletes users and invites] → Written in the README.
- [Existing e2e tests that expect open pages] → All move to the helper in one task, before the pages are tested further.

## Migration Plan

`npm start` applies the migration; content is untouched. Without `.env` the site is closed for everyone, so the human follows the steps above before using it. Going back is a git revert; the three tables can stay.
