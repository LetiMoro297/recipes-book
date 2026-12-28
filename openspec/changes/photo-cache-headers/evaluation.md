# Evaluation: photo-cache-headers

## Iteration 1 — 2026-12-28 — FAIL

### Alignment
- The proposal, delta specs, design and tasks agree with each other. The `site-photos` delta is consistent with the main spec, and no ADR is contradicted.
- The `security-headers` delta does not match what `npm run dev` has to send (finding 2).

### Checks run
| Command | Result |
|---|---|
| `openspec validate photo-cache-headers --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 887/887 pass |
| `npm run test:e2e -- access.spec.ts site.spec.ts dev.spec.ts` | 24/24 pass |
| HTTP probes on `vite preview` and `vite dev` | findings 1 and 2 |
| Browser tests | not run (agents don't run them) |

### Completeness
Tasks: 9/9. Requirements: 4/6 fully implemented. "No framing" and "Referrer policy" miss one kind of answer (finding 1).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Photo response | Content types | yes | `+server.ts:11-17`; `site.spec.ts` "serves the loaded bytes…" |
| Photo revalidation | Unchanged photo | yes | `+server.ts:15`; `site.spec.ts:85-99` |
| Photo revalidation | Replaced photo | yes | `photo.test.ts:28-37`; `site.spec.ts:100-105` |
| Photo revalidation | Visitor with a valid ETag | yes | `site.spec.ts:106-108` |
| Content security policy | Page policy | yes | `vite.config.ts:16-30`; `access.spec.ts:60-74` |
| Content security policy | Nonce per answer | yes | `access.spec.ts:75` |
| The policy breaks nothing | Browsing | not verified | `browser/fixtures.ts:39-56`, runs in CI only |
| The policy breaks nothing | Sign-in still leaves for Google | yes | `access.spec.ts:73` (no `form-action`) and `:121` |
| No framing | Pages and other answers | yes for the listed requests; the requirement fails | `hooks.server.ts:21-22`; `access.spec.ts:78-79`, `hooks.server.test.ts:56-70` |
| Referrer policy | Headers | yes for the listed requests; the requirement fails | `hooks.server.ts:19`; `access.spec.ts:52-80` |
| Referrer policy | Forms still accepted | not verified in a browser | `same-origin` set at `hooks.server.ts:19`; browser tests in CI |

### Quality
The code is small, follows `design.md` and the conventions, and adds no dependencies. I found no dead code or changes outside the scope.

### Blocking findings

1. **[behaviour] `src/hooks.server.ts:19-22`: a visitor's redirect on a data request has neither header.**
   - **What happens:** `curl -D - http://127.0.0.1:4391/utenti/__data.json` with no cookie, on `vite preview`, answers:
     ```
     HTTP/1.1 200 OK
     cache-control: private, no-store
     content-type: application/json

     {"type":"redirect","status":303,"location":"/accesso"}
     ```
     There is no `Referrer-Policy` and no `Content-Security-Policy`. `/schedario/__data.json` behaves the same.
   - **Cause:** for data requests, SvelteKit replaces a 3xx returned by the hook with a new JSON response (`node_modules/@sveltejs/kit/src/runtime/server/respond.js:606-613`). The headers set on the redirect are lost, apart from `Cache-Control`.
   - **Expected:** "Every answer of the site's code" carries `Referrer-Policy: same-origin` and `frame-ancestors 'none'` (both requirements).
   - **Tests:** none covers these headers on this path. The hook unit test uses a fake `resolve`, and the e2e test "the data of a page is a redirect to the sign-in" checks only the body.

2. **[spec] `specs/security-headers/spec.md`, "Content security policy": the requirement cannot hold on `npm run dev`.**
   - **What happens:** `GET /accesso` on `vite dev` sends `style-src 'self' 'unsafe-inline'`. SvelteKit adds this in dev so that Vite can inject `<style>` elements.
   - **Conflict:** the requirement says every page allows no inline style element without a nonce or hash. The next requirement explicitly covers `npm run dev`. Neither the spec nor `design.md` mentions the exception.
   - **Expected:** limit the strict rule to the production build, or state the dev exception.

### Non-blocking notes
- **Answers made before the hook:** the trailing-slash 308 (`/accesso/`), the cross-site form 403 and the reserved-query-parameter 400 carry none of the new headers, and no `Cache-Control` either. It is unclear whether they count as answers "of the site's code". Consider saying so in the spec or in the proposal's out-of-scope list.
- **`If-None-Match` lists:** a list such as `"a", "<current>"` probably gets 200, not 304, because SvelteKit compares the whole value (`respond.js:576-586`). I did not run this case. Browsers send a single tag for this use, so the spec could say "is" rather than "names".
- **Dev server coverage:** "The policy breaks nothing" includes `npm run dev`, but no scenario or automated test checks the policy or violations there.
- **Framing scenario:** it names a signed-in `/schedario`. The e2e test requests `/` and an unknown path instead, and only the unit test covers `/schedario`.


## Iteration 2 — 2026-12-28 — FAIL

### Alignment
- Proposal, delta specs and tasks agree with each other, with the main specs and with the ADRs. The `site-photos` delta modifies "Photo response" consistently.
- `design.md:3` is wrong about the 304. It says SvelteKit builds it "inside `resolve`", but it is built after the hook returns, and only some headers are copied. This causes the blocking finding.

### Checks run
| Command | Result |
|---|---|
| `openspec validate photo-cache-headers --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 888/888 passed |
| `npm run test:e2e -- tests/e2e/site.spec.ts` | 8/8 passed |
| `npm run test:e2e -- tests/e2e/access.spec.ts` | 13/13 passed |
| `npm run test:e2e -- tests/e2e/dev.spec.ts` | 4/4 passed |
| Browser tests | not run (agents do not run them); the fixture was only read, linted and type-checked |
| `curl` on `vite preview` of the production build | the 304 lacks two headers (finding 1) |

`git status` is clean.

### Completeness
Tasks: 9/9. Requirements: 4/6 fully implemented ("No framing" and "Referrer policy" miss the 304 answers).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Content security policy | Page policy | yes | `vite.config.ts:16`; `tests/e2e/access.spec.ts:52` |
| | Dev server | yes | `tests/e2e/dev.spec.ts:38` |
| | Nonce per answer | yes | `tests/e2e/access.spec.ts:52` |
| The policy breaks nothing | Browsing | not verified locally | `tests/e2e/browser/fixtures.ts:39` (runs in CI) |
| | Sign-in still leaves for Google | yes | `tests/e2e/access.spec.ts:52`, `:123` |
| No framing | Pages and other answers | yes | `src/hooks.server.ts:23-25`; `tests/e2e/access.spec.ts:52` |
| | Redirected data request | yes | `src/hooks.server.ts:15-18`; `tests/e2e/access.spec.ts:82` |
| Referrer policy | Headers | yes | `src/hooks.server.ts:22`; `tests/e2e/access.spec.ts:52` |
| | Redirected data request | yes | `tests/e2e/access.spec.ts:82` |
| | Forms still accepted | not verified locally | `same-origin` keeps `Origin`; browser tests in CI |
| Photo response | Content types | yes | `tests/e2e/site.spec.ts:70`; `src/routes/foto/photo.test.ts` |
| Photo revalidation | Unchanged photo | yes | `+server.ts:15`; `tests/e2e/site.spec.ts:85` |
| | Replaced photo | yes | `tests/e2e/site.spec.ts:85`; `src/routes/foto/photo.test.ts:28` |
| | Visitor with a valid ETag | yes | `tests/e2e/site.spec.ts:85` |

### Quality
The code is small, follows the design and the conventions, and adds no dependency. `docs/conventions.md` is updated. I found no dead code and nothing out of scope.

### Blocking findings
1. **[behaviour]** `src/hooks.server.ts:22-25` (with `src/routes/foto/[section=section]/[id]/+server.ts:15`): **the 304 for an unchanged photo has neither `Referrer-Policy` nor `Content-Security-Policy`.**
   - **Cause:** the hook sets both on the 200. SvelteKit then replaces it with a 304 (`node_modules/@sveltejs/kit/src/runtime/server/respond.js:576-603`), copying only `etag`, `cache-control`, `content-location`, `date`, `expires`, `vary` and `set-cookie`.
   - **Expected:** "No framing" and "Referrer policy" say every answer that goes through the site's hook carries these headers. The only exceptions they list are answers made before the hook.
   - **Reproduce:** on `vite preview`, request `/foto/ricette/risotto-alla-zucca` signed in, then again with `If-None-Match` set to the `ETag` received. The second answer is:
     ```
     HTTP/1.1 304 Not Modified
     Vary: Origin
     cache-control: private, no-cache
     etag: "lAWMlP+pxEEQefj+MKNY4/wl4z6DlyjBawh8ibzK3Dw="
     ```
     The 200 has both headers. `HEAD` with the tag behaves like the `GET`.
   - **Tests:** `tests/e2e/site.spec.ts:92-98` checks only the status, `ETag`, `Cache-Control` and body of the 304, so it misses this.
   - **Impact:** limited in practice, because a browser cache keeps the stored 200's headers when it revalidates. The requirement as written is still not met.
   - **Fix:** either the code returns the 304 with these headers itself, with a test for them, or the specs exclude the 304. In both cases correct `design.md:3`.

### Non-blocking notes
- `proposal.md:15` excludes `error.html` (shown when the site's code fails) from the headers, but "No framing" and "Referrer policy" list only the pre-hook exceptions. Naming it in the delta spec would avoid the contradiction.
- "The policy breaks nothing" also covers `npm run dev`, but no automated test looks for violations there: the browser tests use the production build.

Temporary files: none left

## Iteration 3 — 2026-12-28 — FAIL

There is one blocking finding, on `npm run dev` only. All checks pass and the worktree is clean.

### Alignment
- The proposal, delta specs, design and tasks agree with each other. `openspec validate --strict` passes.
- I found no contradiction with the main specs or ADRs. The shared-cache rule in `site-access` still holds, including on 304 answers.
- The design and specs do not mention that Vite's dev client needs a `blob:` worker (finding 1).

### Checks run
| Command | Result |
|---|---|
| `openspec validate photo-cache-headers --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 888/888 pass |
| `npm run test:e2e` on `access`, `site` and `dev` specs | 25/25 pass |
| Browser tests | not run (agents do not run them) |

### Completeness
Tasks: 9/9. Requirements: 5/6 ("The policy breaks nothing" is not met on the dev server).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Content security policy | Page policy | yes | `vite.config.ts:16-30`; `tests/e2e/access.spec.ts:52` |
| | Dev server | yes | SvelteKit `csp.js` changes style directives only; `tests/e2e/dev.spec.ts:38` |
| | Nonce per answer | yes | `csp.mode: 'auto'`; `access.spec.ts:52` |
| The policy breaks nothing | Browsing | not run | `tests/e2e/browser/fixtures.ts:39-56`; runs in CI, on the production build only |
| | Sign-in still leaves for Google | yes | no `form-action`; `access.spec.ts:52`, `:123` |
| No framing | Pages and other answers | yes | `src/hooks.server.ts:23-25`; `access.spec.ts:52`, `src/hooks.server.test.ts` |
| | Redirected data request | yes | `hooks.server.ts:15-19`; `access.spec.ts:82` |
| Referrer policy | Headers | yes | `hooks.server.ts:22`; `access.spec.ts:52` |
| | Redirected data request | yes | `hooks.server.ts:15-19`; `access.spec.ts:82` |
| | Forms still accepted | by reading; browser run not done | `same-origin` keeps `Origin`; browser specs submit "Esci" and "Salva la ricetta" |
| Photo response | Content types | yes | `+server.ts:10-18`; `tests/e2e/site.spec.ts:70` |
| Photo revalidation | Unchanged photo | yes | `+server.ts:9,15`; `site.spec.ts:85` |
| | Replaced photo | yes | `src/routes/foto/photo.test.ts:28`; `site.spec.ts:85` |
| | Visitor with a valid ETag | yes | `hooks.server.ts:20`; `site.spec.ts:85` |

### Quality
The code follows `design.md` and the conventions. It adds no dependencies, has no dead code and makes no changes outside the scope.

### Blocking findings
1. **[behaviour]** `vite.config.ts:18-20`: the policy blocks a script that Vite runs on dev pages.
   - **What happens:** when the dev server disconnects, Vite's client builds a `SharedWorker` from a `blob:` URL (`node_modules/vite/dist/client/client.mjs:1144-1159`). It waits for that worker before calling `location.reload()` (`:1082-1083`).
   - **Why it is blocked:** there is no `worker-src`, so workers fall back to `script-src 'self' 'nonce-…'`, which does not match `blob:`. SvelteKit adds nothing for this in dev; it only changes the style directives.
   - **Effect:** after a dev server restart, the browser should report a violation and open pages should no longer reload by themselves.
   - **What is expected:** "The policy breaks nothing" says every page keeps working as before, with no script blocked, also on `npm run dev`.
   - **How to reproduce:** run `npm run dev`, open a page with the console open, then restart the server.
   - **Evidence limit:** this comes from reading the code and the CSP fallback rules. I did not reproduce it, because no browser starts in the agent sandbox.
   - **Possible fix:** allow `worker-src 'self' blob:` on the dev server only. State that exception in the spec and design next to the style one, since the spec now allows `blob:` for images only. Cover it in `tests/e2e/dev.spec.ts`.

### Non-blocking notes
- No automated test would catch a violation on the dev server: the violation fixture runs only against the production build.
- "Pages and other answers" names a signed-in `/schedario`, but the e2e test requests `/schedario` only as a visitor. Signed-in `/` and the unit test cover the same code path.
- "Replaced photo" is not tested over HTTP by actually replacing the stored bytes. The e2e test uses another photo's tag, and the unit test checks that different bytes give different tags.
- SvelteKit compares `If-None-Match` as a single string, so a list containing the current tag gets 200. A browser revalidating its stored photo sends one tag.

Temporary files: none left

## Iteration 4 — 2026-12-28 — PASS

No blocking findings.

### Alignment
- Proposal, delta specs, design and tasks agree, including the exclusions (pre-hook answers, `error.html`, 304s) and the dev-server exception.
- The modified "Photo response" requirement keeps the main spec's scenario and fits "Photo revalidation".
- I found no contradiction with the main specs I searched (`site-photos` read in full, the others by keyword) or with the ADR titles.

### Checks run
| Command | Result |
|---|---|
| `openspec validate photo-cache-headers --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 888/888 passed (88 files) |
| `npm run test:e2e -- tests/e2e/access.spec.ts` | 13/13 passed |
| `npm run test:e2e -- tests/e2e/site.spec.ts` | 8/8 passed |
| `npm run test:e2e -- tests/e2e/dev.spec.ts` | 4/4 passed |
| SHA-256 and `toBase64` in `workerd`, compatibility date 2026-12-01 | works (tests run on Node, production does not) |
| Browser tests | not run (agents do not run them; CI does) |

`git status` is clean.

### Completeness
Tasks: 12/12. Requirements: 6/6.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Content security policy | Page policy | yes | `vite.config.ts:15-32`; `tests/e2e/access.spec.ts:52` |
| Content security policy | Dev server | yes | `vite.config.ts` (`worker-src` condition); `tests/e2e/dev.spec.ts:38` |
| Content security policy | Nonce per answer | yes | `csp.mode: 'auto'`; `access.spec.ts:52` (second request) |
| Policy breaks nothing | Browsing | by reading only | `tests/e2e/browser/fixtures.ts:39-56`; runs in CI |
| Policy breaks nothing | Sign-in still leaves for Google | yes | no `form-action` in `vite.config.ts`; `access.spec.ts:52`, `:125` |
| No framing | Pages and other answers | yes | `src/hooks.server.ts:25-26`; `access.spec.ts:52`, `src/hooks.server.test.ts` |
| No framing | Redirected data request | yes | `hooks.server.ts:15-19`; `access.spec.ts:84` |
| Referrer policy | Headers | yes | `hooks.server.ts:23`; `access.spec.ts:52` |
| Referrer policy | Redirected data request | yes | `hooks.server.ts:15-19`; `access.spec.ts:84`, `hooks.server.test.ts` |
| Referrer policy | Forms still accepted | yes (browser part in CI) | `same-origin`; browser tests `add-recipe.spec.ts:88`, `menu.spec.ts:75` |
| Photo response | Content types | yes | `src/routes/foto/[section=section]/[id]/+server.ts`; `photo.test.ts`, `site.spec.ts:70` |
| Photo revalidation | Unchanged photo | yes | `+server.ts` (`ETag`); `site.spec.ts:85` |
| Photo revalidation | Replaced photo | yes | `photo.test.ts` (other bytes, other tag); `site.spec.ts:85` (stale tag gets 200) |
| Photo revalidation | Visitor with a valid ETag | yes | `hooks.server.ts:19`; `site.spec.ts:85` |

### Quality
- The code follows `design.md` and the conventions.
- There are no new dependencies, no dead code and no changes outside the scope.
- `docs/conventions.md` is updated.

### Blocking findings
None.

### Non-blocking notes
1. **Lists in `If-None-Match`:** SvelteKit compares the whole header with the tag, after removing a leading `W/`. So `"other", "<current>"` or `*` gets 200 with the full photo, not 304. The requirement says "names the current one", which could be read to include lists. A browser holding one stored answer sends one tag, so I see no practical effect. The spec could say "is the current one".
2. **Limits of the violation fixture:** it covers production browser tests with JavaScript only. Blocked resources on `npm run dev` are checked only through the policy header, not in a browser. The "Browsing" scenario stays unverified until CI runs.
3. **Data-request redirect:** `hooks.server.ts:17` now builds the redirect JSON that SvelteKit built before. It depends on SvelteKit's internal format. `access.spec.ts:84` checks our output, not that SvelteKit's client still reads that format after an upgrade.

Temporary files: none left
