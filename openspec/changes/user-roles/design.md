## Context

See `proposal.md`. `google-login` gives: `readSession` (one query joined to `user`, run by the hook), `requireOwner()`, ownership as a comparison with `OWNER_EMAIL` (not stored), and `/utenti` with the invites. Limit: 5 D1 calls per page.

## Goals / Non-Goals

**Goals:** one place that says who can add; no extra D1 call per request; a log that `cloud-add` can write to.

**Non-Goals:** a permission framework; a `canEdit` check (nothing to protect yet).

## Decisions

### 1. Level as a column, permission in the session

`user.level`: text, not null, default `add`, values `read`, `add`, `edit` (a TypeScript enum in the Drizzle schema). No database `check`: drizzle-kit would add it by rebuilding `user`, and dropping the old table cascades to `session`. The only writer is one action that validates the value.

`readSession` selects it and `event.locals.user` gets `canAdd` (owner, or level not `read`). Pages use `canAdd`, never the level. The layout load passes it to the home beside `isOwner`.

The invite registration in `sign-in.ts` inserts every column in order, so it must list the new one.

### 2. Guard for the add routes

A `requireCanAdd()` next to `requireOwner()`, 404 too, called by every load and action under `/aggiungi` (`/aggiungi` itself needs a `+page.server.ts`). A layout load alone would not cover actions. Checking a path prefix in the hook was the alternative: an `error()` there renders the bare fallback page, not the site's 404.

### 3. Owner never blocked

The session and sign-in code ignore `blocked_at` for the owner, in code, because ownership is not in the database. The actions refuse the owner as a target on the server, comparing the target's email with `OWNER_EMAIL`.

A block keeps the sessions (they are refused at every request), so after an unblock an unexpired one works again. Accepted.

### 4. Log table

`activity`: `id` integer key, `at` timestamp, `action` text (`sign_in`, `level`, `block`, `unblock`), `user_id` → `user` (who did it), `target_user_id` → `user`, nullable, `detail` text, nullable (the new level). No cascade: users are never deleted. `cloud-add` adds its action with the recipe id in `detail`; a new text value needs no migration. It is not in `contentTables`.

Each entry is written in the same `batch()` as what it records, so they succeed or fail together and cost no extra call:

- sign-in: in the batch of `createSession`;
- level, block, unblock: an insert that selects only if the value is going to change, then the update.

Nothing prunes it: at 10 users it stays tiny. The owner reads it in the database.

### 5. `/utenti`

Load: users and open invites in one `batch()`. Actions `level`, `block` and `unblock`, each with a hidden user id and `requireOwner()`. Each user is a small form, so no JavaScript is needed. No confirmation on "Blocca": "Sblocca" undoes it.

## Risks / Trade-offs

- [A route added under `/aggiungi` forgets the guard] → convention in `docs/conventions.md`; `cloud-add` is the next to touch them.
- [The migration loses data] → tested on a database with users and sessions.

## Migration Plan

`npm start` applies the migration. Going back is a git revert; the column and table can stay.
