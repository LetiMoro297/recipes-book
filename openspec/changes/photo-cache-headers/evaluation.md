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

