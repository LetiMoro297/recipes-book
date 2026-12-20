## Why

57 of the 133 requirements in `openspec/specs/` are longer than 500 characters (up to 2163), so 20 of the 24 specs fail `openspec validate --all --strict` on that limit alone. Long requirements bury the rule among examples and edge cases, which belong in scenarios. The human wants the main specs to pass the validation.

ADR 0002 still talks about photos, which ADR 0004 decides: two ADRs describe the same decision in different ways, and 0002's version is outdated. Once 0002 stops saying it, ADR 0004 must not point to 0002 for it.

## What Changes

- Every requirement of the 20 failing specs that is over 500 characters (57 in all) is cut, with no change of behaviour, no new rule and no lost information. Method, per requirement:
  - the old requirement is `REMOVED` (OpenSpec does not let a `MODIFIED` requirement drop scenarios, so it cannot be split in place);
  - its main rule becomes one new requirement and each other rule, example or edge case of the old text another one (`ADDED`), one behaviour each, all under 500 characters, with the old scenarios that check it;
  - a few new scenarios state a moved rule that no old scenario checked; they describe behaviour that already exists.
- Result: 57 requirements `REMOVED`, 166 `ADDED`, 11 new scenarios, no old scenario dropped. Four short requirements are `MODIFIED` only to point to the new names. The mapping old → new is in `design.md`.
- ADR `docs/adr/0002-content-as-yaml-files-in-git.md`: remove every mention of photos (the context sentence, the "Photos are not in git" bullet, the photos consequence). The human asked for this edit to an accepted ADR; no "superseded" mark.
- ADR `docs/adr/0004-photos-in-git.md`: drop the link to ADR 0002 from the context (the sentence stays) and remove the consequence "Replaces the photos point of ADR 0002; …". The human asked for this too.

Out of scope: any code, test or behaviour change; other ADRs, and any other part of ADR 0004; `README.md`; process documents; the wording of the requirements that are already under 500 characters.

## Dependencies

All other changes of the session (`fix-flaky-migrate-test`, `recipe-groups`, `photos-in-content`, `photo-layout`, `shopping-list`): already merged and archived, so the main specs are final.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

`app-runtime`, `back-button`, `card-index`, `content-files`, `content-import`, `cookbook-home`, `dev-environment`, `ingredient-list`, `ingredient-page`, `photo-frame`, `pr-template`, `project-checks`, `pwa-shell`, `recipe-page`, `recipe-schema`, `site-labels`, `site-layout`, `site-menu`, `site-photos`, `site-urls`: wording and structure only, see `specs/` and `design.md`.

## Impact

- Changed: the 20 specs above (through the archive sync; after it, the new requirements follow the untouched ones in each spec) `docs/adr/0002-content-as-yaml-files-in-git.md` and `docs/adr/0004-photos-in-git.md`.
- No code, no test, no dependency, no new ADR.
