## MODIFIED Requirements

### Requirement: Spec scenarios covered by tests
Each scenario of this change's specs that can be automated SHALL be covered by at least one automated unit or e2e test; the others are checked by documented manual steps.

#### Scenario: Coverage
- **WHEN** the tests and the docs (`README.md`, `docs/`) are compared with the scenarios of the capabilities `app-runtime`, `database`, `pwa-shell`, `dev-environment` and `project-checks`
- **THEN** every scenario maps to an automated test, a project check command, or an explicit manual step in `docs/manual-steps.md`
