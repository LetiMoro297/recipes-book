## Iteration 1 — 2026-12-22 — PASS

No blocking findings.

### Alignment
Proposal, delta specs, design and tasks agree with each other. The deltas cover the main requirements that change ("Photo hint", "Single write seam", "Photos are returned, not handled", "Photo inbox"). I found no conflict with the other main specs I searched, or with the ADRs.

### Checks run
| Command | Result |
|---|---|
| `openspec validate site-photo-upload --strict` | valid |
| `npm run lint` | no output (pass) |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit -- --run` | 800/800 pass |
| `npm run test:e2e -- e2e/add-wizard.spec.ts` | 14/14 pass |
| Temporary probe of `shrinkToFit` and `readPhotos` | see below |
| `git status --short` | clean |

The probe tried these inputs:
- **Saved within the limit:** 2000×2000 noise with alpha (358 KB at 600×600), a 20000×3 image, CMYK JPEG, 16-bit PNG and a 200 MP JPEG.
- **Refused as unreadable:** a truncated JPEG and a 272 MP JPEG.

### Completeness
Tasks: 13/13. Requirements: 11/11 added or modified are implemented, and the removed "Photo hint" is gone from the code.

### Scenarios
Test files: `routes` = `src/routes/aggiungi/save.test.ts`, `save` = `src/lib/server/add-content/save.test.ts`, `shrink` = `src/lib/server/content/shrink-photos.test.ts`, `screens` and `state` = `src/lib/add-content/{screens,wizard-state}.test.ts`, `e2e` = `e2e/add-wizard.spec.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Photo section | Recipe with a new ingredient | yes | `SummaryScreen.svelte:96`, `screens:488` |
| | Ingredient alone | yes | `add-content/photos.ts:13`, `screens:503` |
| Photos in memory | Kept across screens | yes | `wizard-state.svelte.ts:38`, `state:42` |
| | Ingredient no longer pending | yes | `wizard-state.svelte.ts:44`, `state:61` |
| | Discarded after the save | yes | `wizard-state.svelte.ts:60`, `state:67` |
| | Choose, replace, remove (manual) | by code; not run | `docs/manual-steps.md:52` |
| | Look and phone (manual) | not run | `docs/manual-steps.md:54` |
| Photos saved | Recipe and new ingredient | yes | `+page.server.ts:73`, `routes:293`, `e2e:217` |
| | Ingredient alone | yes | `+page.server.ts:61`, `routes:103` |
| | No photo | yes | `server/add-content/photos.ts:23`, `routes:312` |
| | Existing ingredient | yes | `server/add-content/photos.ts:23`, `routes:324` |
| | Second import | yes | `shrink-photos.ts:74`, `routes:293` |
| Shrunk to fit | Ordinary photo | yes | `shrink-photos.ts:74`, `shrink:150` |
| | Heavy photo | yes | `shrink-photos.ts:74`, `shrink:162` |
| Unreadable refused | Text named as an image | yes | `server/add-content/photos.ts:37`, `routes:333` |
| | Other image format | yes | `server/add-content/photos.ts:37`, `routes:333` |
| Upload too large | Total size | yes | `add-content/photos.ts:27`, `add-content/photos.test.ts:14` |
| | Body refused | yes | `+page.server.ts:49`, `routes:113` |
| | Server stopped (manual) | by code; not run | `SummaryScreen.svelte:126`, `docs/manual-steps.md:53` |
| Single write seam | Recipe with its new ingredient | yes | `save.ts:149`, `save:155` |
| | Nothing else written | yes | `save:179`, `save:345` |
| Photo folder | Where to drop the photo | yes | `save.ts:179`, `save:323` |
| Photos written | Photos saved | yes | `save.ts:149`, `save:345` |
| | Photo of another item | yes | `save.ts:108`, `save:376` |
| | Photo file that exists | yes | `save.ts:149`, `save:394` |
| | Import fails after the photos | yes | `save:407` |
| | Same photo in the inbox | yes | `save:416` |
| Photo inbox | Inbox is ignored | yes | `src/project.test.ts:30` |
| | No inbox | yes | `routes:293` imports with no inbox folder |
| Request size limit | Large body accepted | yes | `package.json:13`, `e2e:250` |
| | Limit given | yes | `e2e:265` |
| | Same default in both | yes | `scripts/site.ts:31`, `src/project.test.ts:96` |

### Quality
The code follows `design.md` and the conventions, with no new dependency and no change outside the scope. I found no dead code or duplicated logic.

### Blocking findings
None.

### Non-blocking notes
1. `SummaryScreen.svelte:126`: any `error` result shows "le foto potrebbero pesare troppo", including an unexpected server 500 with no photo chosen. The spec only requires this text when no valid answer arrives.
2. `SummaryScreen.svelte:38`: a send error, such as "Le foto pesano troppo", stays on screen after the photos are removed, until the next submit.
3. The submit button stays active while photos are processed (about 2.4 s for the noise image in the probe). From the code, a second press would fail with "exists" and could show that error briefly before the redirect. I did not reproduce this.
4. `save.ts`: a missing content folder is now created, where before the save failed with `write`. No requirement forbids it.
5. The submit handler (cancel on size, appending the files, handling `error`) has no automated test; only the size function does. I did not run it in a browser, so run the manual steps before relying on it.
6. An image over sharp's pixel limit (the 272 MP probe) is reported as "non è leggibile".

