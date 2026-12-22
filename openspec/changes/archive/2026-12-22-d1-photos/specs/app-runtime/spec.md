## MODIFIED Requirements

### Requirement: Site command data update
In step (1), `npm run site` SHALL run the migrations, then the content import. A failing migration SHALL stop the command; import errors SHALL be printed and the command SHALL go on, with the database still without content.

#### Scenario: Failing migration stops the command
- **WHEN** `npm run site` is run and a migration fails
- **THEN** the command stops with a non-zero exit code, without building, starting the server or opening a browser

#### Scenario: Import errors do not stop the command
- **WHEN** `npm run site` is run on an empty database and the content import reports errors
- **THEN** the errors are printed and the command goes on to build, start the server and open the site, which shows no recipe
