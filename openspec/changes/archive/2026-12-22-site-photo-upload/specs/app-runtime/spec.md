## ADDED Requirements

### Requirement: Request size limit
The server started by `npm start` and by `npm run site` SHALL accept request bodies up to 100 MB (`100M`) unless the `BODY_SIZE_LIMIT` environment variable gives another limit.

#### Scenario: Large body accepted by default
- **WHEN** `npm start` runs without `BODY_SIZE_LIMIT` and a valid ingredient draft is posted to its save with a 5 MB photo
- **THEN** the answer is 303 to the new ingredient's page

#### Scenario: Limit given
- **WHEN** `npm start` runs with `BODY_SIZE_LIMIT=1K` and a valid ingredient draft is posted with a photo of 2 KB
- **THEN** the save is refused with HTTP 413 and no file is written

#### Scenario: Same default in both commands
- **WHEN** the `start` script and `scripts/site.ts` are read
- **THEN** both give the server `BODY_SIZE_LIMIT` with the default `100M` and keep a value already set; checked in a unit test
