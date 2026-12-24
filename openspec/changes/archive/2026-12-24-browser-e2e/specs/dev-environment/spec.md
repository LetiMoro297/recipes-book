# Spec Delta

## ADDED Requirements

### Requirement: Browsers downloaded only on request
Only `npm run browsers:install` SHALL download a browser, and only into the repository. No other project command, `npm ci` included, SHALL download one, and only `test:browser` SHALL launch one.

#### Scenario: Browsers only from their command
- **WHEN** the scripts of `package.json` and the files of `scripts/` are read
- **THEN** only `browsers:install` installs or downloads a browser, only `test:browser` runs tests that launch one, and `prepare` does neither

## REMOVED Requirements

### Requirement: No browser downloaded
**Reason**: the browser tests need browsers.
**Migration**: "Browsers downloaded only on request".
