## ADDED Requirements

### Requirement: The deploy loads no content
The deploy SHALL change the online database only by applying migrations: it reads no content file and writes no recipe, ingredient, list entry or photo.

#### Scenario: New database
- **WHEN** the database update runs on an empty database
- **THEN** the content tables, `user`, `session` and `invite` are empty afterwards

#### Scenario: Database with content
- **WHEN** it runs on a database with content and no pending migration
- **THEN** every table is unchanged

## MODIFIED Requirements

### Requirement: Steps for the human
`docs/manual-steps.md` SHALL list in order every step only the human can do to get the site online, and how to check once online that saving a long recipe succeeds within the free plan's limits.

#### Scenario: Complete list
- **WHEN** the section on publishing is read
- **THEN** it covers: the Cloudflare account without a payment card, the `workers.dev` subdomain, the database, the account id, the API token and its permissions, the Google redirect address, the six GitHub secrets, the merge and its log, that a new database starts with no courses, units, categories or tools, the first sign-in, the limits check and the removal of the test recipe

## REMOVED Requirements

### Requirement: First load of the online content
**Reason**: The repository holds no real content any more; the online database already has it.
**Migration**: None for the published site. A new online database stays empty (ADR 0008).
