## Why

Everyone who signs in can do the same things. Before adding recipes goes online (`cloud-add`), the owner must decide who may add, block who should not be there, and be able to look up what happened.

## What Changes

- Every user has a level: read; read and add; read, add and edit. New and existing users get "read and add". The owner can do everything.
- A user with the read level does not get "+ Aggiungi" and the add pages.
- `/utenti` also lists the users: the owner changes their level, blocks and unblocks them. The owner can be neither changed nor blocked. Invite links stay as they are.
- An activity log table records sign-ins, level changes, blocks and unblocks. The site never shows it.

Out of scope:

- Saving from "Aggiungi" (still suspended) and therefore logging added recipes: `cloud-add` writes that entry in the log.
- Editing recipes: the level exists and behaves like "read and add".
- Recipe author (`recipe-origin`), deploy (`cloud-deploy`), backup (`yaml-backup`).
- Showing, filtering or pruning the log; deleting users; choosing the level in the invite.

## Dependencies

`google-login` (archived).

## Capabilities

### New Capabilities

- `user-levels`: the levels, the default one and what each may open.
- `user-management`: the owner's list of users, level changes, block and unblock.
- `activity-log`: what is recorded, and that the site does not show it.

### Modified Capabilities

- `site-access`: the owner is never treated as blocked.
- `cookbook-home`: the add button is only for users who can add.
- `site-add-wizard`: the suspended save answers 503 only to users who can add.

## Impact

`schema.ts` and one migration (`user.level`, table `activity`); `src/lib/server/access/`; `/utenti`, the home, the `/aggiungi` routes; README, conventions, manual steps. No new dependency.
