# Spec Delta

## REMOVED Requirements

### Requirement: Command suspended
**Reason**: Adding has returned, on the site only.
**Migration**: Add from `/aggiungi`.

## ADDED Requirements

### Requirement: Command points to the site
`npm run content:add` SHALL print, in Italian on the standard error, that nothing can be added from the terminal and that content is added from the page "Aggiungi" of the site, and SHALL exit with code 1. It SHALL ask nothing and open neither the content folder nor the database.

#### Scenario: Command run
- **WHEN** `npm run content:add` is run with `CONTENT_PATH` set to a valid content and `D1_STATE_PATH` to a folder that does not exist
- **THEN** it exits with code 1 without waiting for input, the message is on the standard error, the content is unchanged and the `D1_STATE_PATH` folder still does not exist
