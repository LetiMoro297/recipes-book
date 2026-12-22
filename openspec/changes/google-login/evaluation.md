## Iteration 1 — 2026-12-22 — FAIL

The behaviour is correct and every check passes. The one blocking finding is a small quality defect in a test.

### Alignment
Proposal, delta specs, design, tasks and ADR 0006 agree with each other, and `openspec validate --strict` passes. Two wording points are listed in the notes; neither blocks.

### Checks run
| Command | Result |
|---|---|
| `openspec validate google-login --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 75 files, 744 tests passed |
| `npm run test:e2e` (whole suite, since the change touches all of it) | 112 passed |
| Edge-case requests to a throw-away preview server | no bypass found |

The sandbox denied the outbound LAN connection during e2e. So the "not reachable on non-loopback addresses" assertion in `e2e/server.spec.ts` passed without really testing anything in this run.

### Completeness
Tasks: 16/16. Requirements: all delta requirements are implemented. "Real sign-in works" is manual and I did not verify it: it needs a real Google client.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Closed site | Pages and photos; made-up session | yes | `src/hooks.server.ts:7-15`; `e2e/access.spec.ts:29` |
| | Page data; actions | yes | same; `e2e/access.spec.ts:52`, `:57` |
| | Public files | yes | `e2e/access.spec.ts:72` |
| Sign-in page | Page; already signed in | yes | `src/routes/accesso/`; `access.test.ts:80`, `:101`; `e2e/access.spec.ts:80` |
| Start of sign-in | Redirect; fresh values | yes | `access/sign-in.ts`; `access.test.ts:124`; `e2e/access.spec.ts:91` |
| Return from Google | Refused answers and identities; no call without valid state | yes | `access/google.ts`; `access.test.ts:136`, `:159`; `google.test.ts:61` |
| Who can sign in | Registered; owner; no invite; same email | yes | `admit` in `sign-in.ts`; `access.test.ts:177-204` |
| Session | Cookie and database; expired | yes | `access/session.ts`; `session.test.ts:11`, `:37` |
| Sign out | Old cookie; not by a link | yes | `routes/esci/+server.ts`; `e2e/access.spec.ts:151` |
| Blocked users | Open session; new sign-in | yes | `session.test.ts:43`; `access.test.ts:268` |
| Owner | Another user; owner changed | yes | `utenti/page.test.ts:73`; `session.test.ts:50`; `e2e/access.spec.ts:183` |
| Private answers | Headers | yes | `hooks.server.ts:17-18`; `hooks.server.test.ts:45`; `e2e/access.spec.ts:80` |
| Access configuration | Missing; git-ignored; secret not in build | yes | `config.test.ts`; `e2e/access.spec.ts:163`; `e2e/bundle.spec.ts:20` |
| Invites: making, listing | New, shown once, name refused, usable only, empty | yes | `utenti/page.test.ts:27-64` |
| Invite validity | Expired; revoked; second person | yes | `access.test.ts:219`, `:243` |
| Invite page and registration | Valid, invalid, new user, already registered | yes | `access.test.ts:205`, `:257`, `:292`; `e2e/access.spec.ts:124` |
| site-menu | On every page; visitor; owner | yes | `e2e/site-menu.spec.ts:58-92` |
| app-runtime, site-photos | Modified scenarios | yes | `e2e/server.spec.ts`, `site-command.spec.ts`, `site.spec.ts` |

### Quality
The code follows `design.md` and the conventions. It adds no runtime dependency and the docs are updated.

### Blocking findings
1. [quality] `src/lib/server/access/google.test.ts:21`
   - **What happens:** the fake `fetch` is `vi.fn(async (...args: [string, RequestInit]) => (args ? response : response))`. Both branches are the same, and `args` is an array, so it is always truthy. The conditional is dead code, apparently there only to use the parameter that types `fetch.mock.calls`.
   - **Expected:** no dead code, and readable, idiomatic code. Type the mock without a fake branch, for example `vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => response)`.
   - **How to reproduce:** read the line.

### Non-blocking notes
- **Session cookie attributes:** no test asserts `HttpOnly`, `SameSite`, `Secure` or `Path` on the session cookie. `session.test.ts` only checks that no default is overridden. I confirmed the defaults in SvelteKit 3.5.0, and e2e asserts them for the `google` cookie.
- **Framework answers before the hook:** without a session, `GET /schedario/` answers 308 with no `Cache-Control`. A POST, PUT or DELETE from another origin answers 403. "Closed site" says "whatever its path or method" gets a 303. No content leaks, but the spec wording could allow for these.
- **"Saving is suspended" (main spec `site-add-wizard`):** it still says the save action refuses *every request* with 503, while a visitor now gets 303. It holds only if read as "every request that reaches the action".
- **Script save with an expired session:** the wizard follows the 303 and shows the upload-failed error, not the sign-in page. The draft is kept, as the comment in `hooks.server.ts` intends.
- **Leftover test:** `e2e/add-wizard.spec.ts:113` ("answers any host and forwarded address") tests the scenario of the removed requirement "Write pages always available".
- **Invite name limit:** 60 is written in `utenti/+page.server.ts`, in `maxlength="60"` and in the error text. `maxlength` counts UTF-16 units and the server counts code points.
- **Photos:** they remain public static files of the build until `d1-photos`, as the proposal and design accept.

Temporary files: none left

## Iteration 2 — 2026-12-22 — PASS

No blocking findings. The two manual checks (real Google sign-in and how the pages and menu look) were not run.

### Alignment
- Proposal, delta specs, design, tasks and ADR 0006 agree with each other.
- The deltas remove or modify every main-spec requirement that the closed site contradicts (no login, open write pages, menu, photo cache, start-up checks).
- The `app-runtime` and `site-menu` Purpose lines were updated directly in the main specs, as task 5.1 asks.

### Checks run
| Command | Result |
|---|---|
| `openspec validate google-login --strict` | pass |
| `openspec validate --all --strict` | 28 pass, 1 fails: `cookbook-home`, a length warning in a spec this branch doesn't touch (note 1) |
| `npm run lint` / `format:check` / `check` | pass / pass / 0 errors, 0 warnings |
| `npm run test:unit` | 75 files, 744 tests pass |
| `npm run test:e2e -- access bundle server site-menu site-command site.spec add-wizard` | 54 pass |
| Extra requests to the built site, throw-away database | no content reached a visitor (notes 2 and 3) |
| `git status --short` | clean |

### Completeness
Tasks: 16/16. Requirements: 23/23 added or modified are implemented, and the 2 removals hold. "Real sign-in works" is implemented but only a manual check can confirm it.

### Scenarios
Test files: `access.test` = `src/routes/accesso/access.test.ts`, `access.spec` = `e2e/access.spec.ts`, `page.test` = `src/routes/utenti/page.test.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Closed site | pages and photos, page data, actions, made-up session, public files | yes | `hooks.server.ts:7-19`; `access.spec:29,52,57,72`; `hooks.server.test.ts:20` |
| Sign-in page | page, already signed in | yes | `accesso/+page.server.ts:6-17`; `access.spec:80`; `access.test:80,101` |
| Start of sign-in | redirect, fresh values | yes | `sign-in.ts:18-27`, `google.ts:7`; `access.spec:91`; `access.test:124` |
| Return from Google | refused answers and identities, no call without valid state | yes | `sign-in.ts:31`, `google.ts:21`; `access.test:136,159`; `google.test.ts:61,79` |
| Who can sign in | registered, owner, no invite, same email | yes | `sign-in.ts:43`; `access.test:177,188,195` |
| Session | cookie and database, expired | yes | `session.ts:9-41`; `session.test.ts:11,37` |
| Sign out | old cookie, not by a link | yes | `esci/+server.ts:7`; `access.spec:151` |
| Blocked users | open session, new sign-in | yes | `session.ts:28`, `sign-in.ts:43`; `session.test.ts:43`; `access.test:268` |
| Owner | another user, owner changed | yes | `sign-in.ts:88`, `config.ts:15`; `page.test:73`; `access.spec:183` |
| Private answers | headers | yes | `hooks.server.ts:17-18`; `access.spec:80`; `hooks.server.test.ts:45` |
| Configuration | missing, ignored by git, secret not in build | yes | `config.ts:6`; `access.spec:163`; `config.test.ts:19,34`; `e2e/bundle.spec.ts:20` |
| Making an invite | new, shown once, name refused | yes | `utenti/+page.server.ts:20-25`; `page.test:27,42` |
| Open invites | only usable, empty | yes | `invites.ts:17`; `page.test:53` |
| Invite validity | expired, revoked, second person | yes | `sign-in.ts:72`; `access.test:219,243` |
| Invite page | valid, invalid | yes | `invito/[token]/+page.server.ts:7`; `access.test:292` |
| Registration through invite | new user, already registered | yes | `sign-in.ts:43-85`; `access.test:205,257` |
| `app-runtime` | binding, site command, build, unknown route | yes | `e2e/server.spec.ts`, `e2e/site-command.spec.ts`, `e2e/site.spec.ts:106` |
| `site-menu` | on every page, owner, visitor | yes | `SiteMenu.svelte`, `+layout.svelte`; `e2e/site-menu.spec.ts` |
| `site-photos` | content types | yes | `hooks.server.ts:17`; `e2e/site.spec.ts:62` |

### Quality
The code follows `design.md` and the conventions, adds no runtime dependency and stays within 5 D1 calls per request. I found no dead code, duplication or out-of-scope changes.

### Blocking findings
None.

### Non-blocking notes
1. **CI risk, not from this change:** `validate --all --strict` fails on `cookbook-home` (requirement text over 500 characters). CI runs this command, so the next PR to `master` would likely fail.
2. **Answers that skip the hook:** SvelteKit answers some visitor requests itself, with no 303 and no `Cache-Control`.
   - `/schedario/`, `/utenti/` and `/accesso/` get a 308 to the path without the slash.
   - Cross-site or `Origin`-less `POST`/`PUT`/`PATCH`/`DELETE` get a 403.

   No data is exposed, and the path without the slash then gets the 303. I read "reaches the site's code" as not covering these; the wording of "Closed site" and "Private answers" could say so.
3. **500 on a crafted request:** an owner `POST /utenti?/create` with `Content-Type: text/plain` answers 500 (`utenti/+page.server.ts`, `request.formData()`). The page's forms can't send this.
4. **README wording:** it still says "Every page has a header with … a ☰ button", then that a visitor sees no menu.

Temporary files: none left

## Iteration 3 — 2026-12-22 — PASS

### Alignment
Proposal, delta specs, design, tasks and ADR 0006 agree. No delta contradicts a main spec or an accepted ADR in a way that affects judging the code. Note 1 covers one wording overlap.

### Checks run
| Command | Result |
|---|---|
| `openspec validate google-login --strict` | valid |
| `openspec validate --all --strict` | 29 passed, 0 failed |
| `npm run lint`, `format:check`, `check` | clean (types: 0 errors, 0 warnings) |
| `npm run test:unit` | 752/752 passed |
| `npm run test:e2e` (access, bundle, server, site-command, site-menu, site, add-wizard) | 55/55 passed |
| Extra requests to the built site (odd paths and methods, wrong content type, cross-origin post, owner and non-owner actions, HTML in an invite name) | no content leaked, no guard bypass, HTML escaped |

The sandbox blocked the network probe in `server.spec.ts`, so its "not reachable on the LAN" assertion proves nothing in this run. The change does not touch the binding.

`git status` is clean.

### Completeness
Tasks: 16/16. Requirements: 23/23 implemented. "Real sign-in works" still needs the human's manual step; I did not run it.

### Scenarios
"unit" means `src/routes/accesso/access.test.ts` unless another file is named. "e2e" means `e2e/access.spec.ts` unless another file is named.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Closed site | Pages and photos, page data, actions, made-up session, public files | yes | `src/hooks.server.ts:8-19`; e2e, `src/hooks.server.test.ts` |
| Sign-in page | Page, already signed in | yes | `src/routes/accesso/+page.server.ts`; unit:80, unit:101, e2e |
| Start of the Google sign-in | Redirect, fresh values | yes | `sign-in.ts` `startSignIn`; unit:124, `google.test.ts:28`, e2e |
| Return from Google | Refused answers, refused identities, no call without state | yes | `google.ts`, `sign-in.ts` `takePending`; unit:88, unit:136, unit:159, `google.test.ts:61` |
| Who can sign in | Registered, owner's first, no invite, same email | yes | `sign-in.ts` `admit`; unit:177-195 |
| Session | Cookie and database, expired | yes (note 2) | `session.ts`; `session.test.ts` |
| Sign out | Old cookie, not by a link | yes | `src/routes/esci/+server.ts`; unit:281, e2e |
| Blocked users | Open session, new sign-in | yes | `session.ts` `readSession`; `session.test.ts`, unit:268 |
| Owner | Another user, owner changed | yes | `requireOwner`; `utenti/page.test.ts`, e2e |
| Private answers | Headers | yes (note 3) | `hooks.server.ts:17-18`; e2e, hook test |
| Access configuration | Missing, git ignore, secret not in build | yes | `config.ts`; `config.test.ts`, e2e, `e2e/bundle.spec.ts` |
| Real sign-in works | Owner and guest (manual) | step written | `docs/manual-steps.md`, "Access" |
| Making an invite | New, shown once, name refused | yes | `utenti/+page.server.ts`; `utenti/page.test.ts` |
| Open invites | Only usable, empty | yes | `invites.ts` `openInvites`; `utenti/page.test.ts` |
| Invite validity | Expired, revoked, second person (also at once) | yes | `useInvite` batch; unit:219, unit:243 |
| Invite page | Valid, invalid | yes | `invito/[token]/`; unit:292, e2e |
| Registration through an invite | New user, already registered | yes | unit:205, unit:257 |
| Loopback, site command, production build | All modified scenarios | yes | `e2e/server.spec.ts`, `e2e/site-command.spec.ts`, `e2e/site.spec.ts` |
| Menu button, menu drawer content | Every page, visitor, owner, look (manual) | yes | `SiteMenu.svelte`; `SiteMenu.test.ts`, `e2e/site-menu.spec.ts` |
| Photo response | Content types | yes | hook; `e2e/site.spec.ts` |

### Quality
The code follows `design.md` and the conventions. No new runtime dependency and no dead code found. Pages stay within 5 D1 calls; the worst case, `/accesso/google` with an old session cookie, makes exactly 5.

### Blocking findings
None.

### Non-blocking notes
1. `openspec/specs/site-add-wizard/spec.md`, "Saving is suspended", still says the save action refuses **every** request with 503. A visitor without a session now gets 303. "Closed site" runs no page code for them, so the intent is clear, but a `MODIFIED` delta saying "every request of a signed-in user" would remove the overlap.
2. No test reads the real `Set-Cookie` of the session. `session.test.ts` checks only that `{ maxAge }` is passed. `HttpOnly`, `SameSite=Lax`, `Path=/` and `Secure` come from SvelteKit's defaults, which I confirmed in its `cookie.js`.
3. `/schedario/` and `/accesso/` without a session get SvelteKit's own 308 to the path without the slash, with no `Cache-Control`. It happens before the hook and carries no data, and the next request gets the 303. Read strictly, "whatever its path" and "every answer" do not hold for it.
4. `openspec/specs/cookbook-home/spec.md` is edited outside the change's scope, apparently to get `validate --all --strict` to pass. The meaning is unchanged.

Temporary files: none of my own left (the probe script is deleted). The shared `tsx-501` and `playwright-transform-cache-501` tool caches in `$TMPDIR` may hold entries from the test runs; I left them because other sessions use them.
