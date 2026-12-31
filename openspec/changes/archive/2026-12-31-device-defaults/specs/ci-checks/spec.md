## MODIFIED Requirements

### Requirement: Browsers installed for the browser tests
The workflows that run the project checks (`ci.yml` and `staging.yml`) SHALL install Chromium and WebKit, with their system libraries, by `npm run browsers:install` before `npm run test:browser`. A failed install or browser test SHALL fail the job.

#### Scenario: Install before the tests
- **WHEN** `ci.yml` and `staging.yml` are read
- **THEN** the `checks` job has a step `npm run browsers:install -- --with-deps` before the step `npm run test:browser`, both with `if: ${{ !cancelled() }}` and no `continue-on-error`, and no browser setup action

#### Scenario: Push to develop and PR to master
- **WHEN** `develop` is pushed, or a PR to `master` is opened
- **THEN** the run's `checks` job runs the browser tests in the four combinations, and a failing one fails the run and stops the publish
