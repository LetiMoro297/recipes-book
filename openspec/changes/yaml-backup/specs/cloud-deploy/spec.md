## MODIFIED Requirements

### Requirement: Online database only from the deploy
The online database SHALL be used only by the deploy's update and by the backup, which only reads it (capability `yaml-backup`). The update SHALL refuse to start without `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and `D1_DATABASE_ID`, before contacting Cloudflare. No npm script SHALL run either, and the local commands SHALL keep using the local database.

#### Scenario: Run without settings
- **WHEN** the update script is run with none of the three set
- **THEN** it exits non-zero naming them, and creates or changes no database

#### Scenario: Local commands unchanged
- **WHEN** `npm run db:migrate` is run with no `D1_DATABASE_ID`
- **THEN** it updates the local database under the same file name as before this change
