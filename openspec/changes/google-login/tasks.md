Read `design.md` first. Do not read or write a real `.env`: tests use fake values.

## 1. Foundations

- [x] 1.1 Add `user`, `session` and `invite` to `src/lib/server/db/schema.ts` (design §3) and generate the migration; test uniqueness, the cascade and that a database holding only users still loads the content
- [x] 1.2 Declare the three secrets in `cloudflare.config.ts` and `src/app.d.ts`, add `.env.example` and one module that gives the configuration or says it is missing; test complete, missing and empty values and "File ignored by git"
- [x] 1.3 Add the token and session module (create, read with user, delete, clean up); test "Session", "Blocked users" (open session), "Owner" (ignoring case) and that only hashes are stored

## 2. Closing the site

- [x] 2.1 Add `src/hooks.server.ts` and the `Locals` type (design §1): session, open routes, redirect, cache header; test "Closed site", "Private answers" and the photo header with unit tests
- [x] 2.2 Add the e2e session helper and fake configuration (design §7) and move every file in `e2e/` to it, with the redirect followed in `site-command.spec.ts`; run all of `e2e/` once, since every file changes
- [x] 2.3 Add an e2e file for "Closed site" on the production build, and "Secret not in the build" to `e2e/bundle.spec.ts`; run both

## 3. Sign-in

- [x] 3.1 Add the Google module (design §2): authorization address, code exchange, identity checks; test "Start of the Google sign-in" and "Refused identities" with a fake `fetch`
- [x] 3.2 Add `/accesso` with its form, refusal messages and missing configuration; test the page and action scenarios, and an unknown code in the query
- [x] 3.3 Add registration and `/accesso/google` (design §5); test on local D1 "Return from Google", "Who can sign in", "Registration through an invite", "Second person" (also at the same time) and the blocked sign-in
- [x] 3.4 Add `/esci`; test "Sign out"

## 4. Invites and menu

- [x] 4.1 Add `/utenti` with making, listing and revoking invites; test their scenarios and the 404 for other users, actions included
- [x] 4.2 Add `/invito/[token]`; test "Invite page"
- [x] 4.3 Add the layout load, hide the menu from visitors, add "Gestione utenti" and "Esci"; test the `site-menu` scenarios and run `e2e/site-menu.spec.ts`

## 5. Documentation and checks

- [x] 5.1 Write `docs/google-login.md` (design §8); update `README.md` (closed site, variables, new pages, reason of the `HOST` warning, what deleting `data/d1` loses), `docs/conventions.md` (new routes are closed by default, e2e helper), `docs/manual-steps.md` (real sign-in, menu look) and the Purpose of `app-runtime` and `site-menu`; verify every manual scenario has its step
- [x] 5.2 Run the local checks and `npx openspec validate --all --strict`; start the site without `.env` on a new `D1_STATE_PATH` inside the repository (deleted afterwards) and verify that `/accesso` says it is not configured and `/` redirects to it

## 6. Session of one year

- [ ] 6.1 Make the session last 365 days instead of 30, cookie and database alike (design §4), in `src/lib/server/access/session.ts`; update the duration in `session.test.ts` and run the local checks
