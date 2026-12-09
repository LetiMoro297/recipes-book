# Evaluation: add-site-theme

## Iteration 1 — 2026-12-08 — PASS

### Alignment
- The artifacts agree with each other and with the main specs. `openspec validate add-site-theme --strict` passes.
- The `app-runtime` delta modifies only the home title and the placeholder wording. It does not touch the loopback or no-login requirements.
- ADR 0003 matches the proposal and the specs: look, Italian interface, diet colours, no outside resources.

### Checks run
| Command | Result |
|---|---|
| `openspec validate add-site-theme --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass (0 errors, 0 warnings) |
| `npm run test:unit` | pass (20 files, 197 tests) |
| `npm run test:e2e -- e2e/home.spec.ts e2e/pwa.spec.ts e2e/site.spec.ts e2e/server.spec.ts` | pass (23/23) |
| `git status` after all checks | clean |

### Completeness
Tasks: 13/13, all ticked and present in the code. Requirements: 11/11 (including the `app-runtime` delta).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Paper cookbook look | Palette defined once | yes | `src/app.css:1-30`, `src/app.css.test.ts` |
| Paper cookbook look | Look on a page (manual) | manual | README "Look and layout" |
| Diet colours | Three diets defined | yes | `src/app.css:15-20`, `src/app.css.test.ts` (codes equal `diets`) |
| Diet colours | Colours distinguishable (manual) | manual | README "Look and layout" |
| Mobile first, no outside resources | Viewport declared | yes | `src/app.html`, `e2e/home.spec.ts:7` |
| Mobile first, no outside resources | Nothing from outside | yes | `e2e/home.spec.ts:37` (HTML and linked stylesheets) |
| Mobile first, no outside resources | Phone and desktop (manual) | manual | README "Look and layout" |
| Site header and identity | Header on the home | yes | `src/routes/+layout.svelte`, `e2e/home.spec.ts:7` |
| Site header and identity | Header on the error page | yes | `e2e/home.spec.ts:19` |
| Site header and identity | Manifest identity | yes | `static/manifest.webmanifest`, `e2e/pwa.spec.ts:21` |
| Page titles | Home title | yes | `src/routes/+page.svelte`, `e2e/home.spec.ts:7` |
| Page titles | Not-found title | yes | `src/routes/+error.svelte`, `e2e/home.spec.ts:19` |
| Not-found and error page | Unknown path | yes | `e2e/home.spec.ts:19` |
| Not-found and error page | Pages of the next changes | yes | `e2e/home.spec.ts:29` |
| Not-found and error page | Unexpected error | yes | `src/routes/error-page.test.ts` (404 and 500) |
| Provisional home | Both lists | yes | `e2e/site.spec.ts:77` |
| Provisional home | Empty sections | yes | `e2e/site.spec.ts:175` |
| Provisional home | One section empty | yes | `e2e/site.spec.ts:189` |
| Provisional home | Reflects the database | yes | `e2e/site.spec.ts:90` |
| Provisional home | Names are text | yes | `e2e/site.spec.ts:90` |
| Alphabetical order | Case and accents | yes | `src/lib/sort.test.ts`, `src/lib/server/catalog.test.ts` |
| Alphabetical order | Same name differing in case only | yes | `src/lib/sort.test.ts` |
| URL scheme | Paths built | yes | `src/lib/urls.ts`, `src/lib/urls.test.ts` |
| URL scheme | Home uses them | yes | `e2e/site.spec.ts:77` |
| Photo route | Recipe photo | yes | `e2e/site.spec.ts:130`, `src/lib/server/photos.test.ts` |
| Photo route | Ingredient photo of the same id | yes | `e2e/site.spec.ts:130`, `photos.test.ts` |
| Photo route | Content types (including `.JPG`) | yes | `e2e/site.spec.ts:130`, `photos.test.ts` |
| Photo not available | Unknown id, No photo | yes | `e2e/site.spec.ts:142`, `photos.test.ts` |
| Photo not available | File removed after the import | yes | `e2e/site.spec.ts:167`, `photos.test.ts` |
| Photo not available | Other section | yes | `e2e/site.spec.ts:142`. I also ran `/foto/recipes/aglio` against a built server: 404 HTML page. |
| Photo not available | Path traversal in the URL | yes | `e2e/site.spec.ts:153` (secret file next to the photos folder) |
| Photo not available | Path traversal in the stored name | yes | `photos.test.ts` (`../../secret.txt`, `/etc/hosts`, `ingredients/aglio.jpg`, `..`, `.`) |
| Photo URL helper | With a photo, Without a photo | yes | `src/lib/urls.ts:12`, `src/lib/urls.test.ts` |
| app-runtime (modified) | Build and start | yes | `e2e/home.spec.ts:7` |
| app-runtime (modified) | Unknown route | yes | `e2e/home.spec.ts:19` |

### Quality
- The code follows `design.md`: plain CSS with the tokens of D1, no new runtime dependency, `readPhoto` with an id-format check, a plain-file-name check and a resolved-path-inside-folder check, and sorting with `Intl.Collator('it')` plus the id tie-breaker.
- The server-starting helper moved to `e2e/support.ts` with no behaviour change.
- The eslint-disable comments for `svelte/no-navigation-without-resolve` have a justification.
- No dead code and nothing outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. [spec] `design.md` D5 and `proposal.md` Impact name the matcher `src/params/section.ts`. The code uses `src/params.ts` with `defineParams` (SvelteKit 3). It works, but the artifacts are slightly out of date. Fixing this wording at archive time is enough.
2. [quality] `src/lib/server/catalog.ts:6-11` selects `title` as `name` to reuse `byName`, then maps it back to `title`. It works, but it is a little roundabout.
3. [behaviour] The "Unexpected error" scenario says the page "has the header". The component test renders only `+error.svelte`, so it cannot see the header, which comes from the layout. The layout wraps every error page, so the behaviour holds. No test exercises a real 500 over HTTP.
