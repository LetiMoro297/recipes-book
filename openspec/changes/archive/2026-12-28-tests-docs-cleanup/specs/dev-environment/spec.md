# Spec Delta

## MODIFIED Requirements

### Requirement: Caches and ignored paths
The npm cache SHALL be stored in `.cache/` inside the repository, which SHALL be git-ignored, using only files committed in the repository (no manual environment setup). Build output (`.cloudflare/` included), `node_modules`, test reports, the default local database folder and the `.worktrees/` directory (change worktrees created inside the repository) SHALL be git-ignored.

#### Scenario: Caches inside the repository
- **WHEN** `npm ci` has been run on a fresh clone, and `npm config get cache` is run from the project root
- **THEN** it prints `<repo>/.cache/npm`, npm warns of no unknown project setting, and `git status` is clean

#### Scenario: Ignored paths
- **WHEN** the project is built and all checks are run
- **THEN** `git status --porcelain` is empty

#### Scenario: Other worktrees are not scanned
- **WHEN** `.worktrees/other/` contains a copy of the project with a lint error, an unformatted file, a type error and a failing unit test, and all checks are run in the main checkout
- **THEN** all checks still pass and `git status --porcelain` is empty

## REMOVED Requirements

### Requirement: README contents
**Reason**: It only asks for documentation content; no test reads Markdown.
**Migration**: `README.md` is checked by review.

### Requirement: README hooks and manual steps
**Reason**: It only asks for documentation content.
**Migration**: `README.md` and `docs/manual-steps.md` are checked by review.

### Requirement: Manual steps kept lean
**Reason**: The manual steps are now a short list of checks before a release.
**Migration**: See "Spec scenarios covered by tests" in `project-checks`.

### Requirement: README states the header and back button once
**Reason**: The README no longer describes the pages.
**Migration**: The behaviour is specified by the capabilities of the pages.
