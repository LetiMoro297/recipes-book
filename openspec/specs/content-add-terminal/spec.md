# content-add-terminal Specification

## Purpose
Defines `npm run content:add`, the terminal command for adding a recipe or an ingredient: it is suspended and only says so.
## Requirements
### Requirement: Command suspended
`npm run content:add` SHALL print, in Italian on the standard error, that adding from the terminal is suspended and will return on the site, and SHALL exit with code 1. It SHALL ask nothing and open neither the content folder nor the database.

#### Scenario: Command run
- **WHEN** `npm run content:add` is run with `CONTENT_PATH` set to a valid content and `D1_STATE_PATH` to a folder that does not exist
- **THEN** it exits with code 1 without waiting for input, the message is on the standard error, the content is unchanged and the `D1_STATE_PATH` folder still does not exist

