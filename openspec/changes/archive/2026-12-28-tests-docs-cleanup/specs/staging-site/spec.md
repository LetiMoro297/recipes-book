# Spec Delta

## MODIFIED Requirements

### Requirement: Publish only when the checks pass
The staging workflow SHALL run the same project check commands as CI's `checks` job (capability `ci-checks`), each reported even when an earlier one fails. It SHALL update the staging database and publish only when all of them passed.

#### Scenario: Same checks as CI
- **WHEN** the workflow is compared with the six commands listed in the test itself
- **THEN** the checks job has one step per command, in order, every step after the first check has `if: ${{ !cancelled() }}`, none has `continue-on-error`, and the job that publishes `needs` it with no `if:` of its own

## REMOVED Requirements

### Requirement: Staging steps for the human
**Reason**: It only asks for documentation content; no test reads Markdown.
**Migration**: The steps move to `docs/publishing.md`, checked by review.
