## 1. Data and access

- [ ] 1.1 Add `user.level` and table `activity` to `schema.ts`, generate the migration, list the new column in the invite registration; unit tests: default `add` for new and existing users, sessions kept by the migration, no name or email column in the log
- [ ] 1.2 Session: `canAdd` in `locals`, owner never blocked (session and sign-in), `requireCanAdd()`; unit tests for every level, the owner and a blocked owner
- [ ] 1.3 Record sign-ins in the batch of `createSession`; unit tests: registration and later sign-in logged, refused ones not

## 2. Add pages

- [ ] 2.1 Guard every load and action under `/aggiungi`; let `signIn()` in `e2e/support.ts` choose the level; tests of the 404 addresses, the reading pages for a `read` user, and 503 still for who can add
- [ ] 2.2 Show "+ Aggiungi" on the home only with `canAdd`; test with and without

## 3. Gestione utenti

- [ ] 3.1 Server functions: list users (owner first, then by name), set level, block, unblock, each logging only real changes and refusing the owner; unit tests
- [ ] 3.2 `/utenti` load (one batch) and actions with their 404 and 400 answers; tests, including no log entry in the page data
- [ ] 3.3 `/utenti` page: user rows, controls, labels in `labels.ts`, accessible names; tests of the markup

## 4. Docs

- [ ] 4.1 README (levels, `/utenti`, the `activity` table), `docs/conventions.md` (`requireCanAdd()`), `docs/manual-steps.md` (users list look)
