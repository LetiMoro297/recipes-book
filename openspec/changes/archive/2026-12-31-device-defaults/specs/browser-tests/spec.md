## RENAMED Requirements

- FROM: `### Requirement: Browsers inside the repository`
- TO: `### Requirement: Where the browsers are kept`

## MODIFIED Requirements

### Requirement: Where the browsers are kept
On a shared device `npm run browsers:install` SHALL download Chromium and WebKit into the git-ignored `.cache/`, and it and `test:browser` SHALL keep browsers and temporary files there, not in the home or system temporary folders. On a dedicated device both SHALL use Playwright's standard locations. Both pass their arguments to Playwright and exit with its exit code.

#### Scenario: Install location
- **WHEN** `npm run browsers:install` is run on a shared device
- **THEN** both browsers are under `.cache/ms-playwright/`, `git status --porcelain` is empty, and nothing is added to the user's Playwright cache or temporary folder; manual step in `docs/manual-steps.md`

#### Scenario: Command environment
- **WHEN** the wrapper of the two scripts runs a command, on a shared and on a dedicated device
- **THEN** on the shared one the command gets `PLAYWRIGHT_BROWSERS_PATH` and `TMPDIR` inside `.cache/`, on the dedicated one those of the caller, and in both its arguments and exit code pass through

#### Scenario: Browsers missing
- **WHEN** `npm run test:browser` is run with no browser installed
- **THEN** it exits non-zero saying to install them, and downloads nothing; manual step in `docs/manual-steps.md`
