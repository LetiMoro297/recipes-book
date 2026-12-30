## MODIFIED Requirements

### Requirement: Concurrent ingredient save refused
A save SHALL be refused with HTTP 409, writing nothing, when the ingredient was saved after the edit started, also between the check and the write. The error SHALL be "Nel frattempo questo ingrediente è stato modificato: le tue modifiche non sono state salvate. Premi «Annulla» per ripartire dalla versione aggiornata.". The answers stay on the summary. An ingredient deleted in the meantime, restored or added again included, answers HTTP 404 instead (capability `ingredient-delete`).

#### Scenario: Second save
- **WHEN** two editors open `aglio`, the first saves and then the second saves another name
- **THEN** the second gets HTTP 409 with that error, the ingredient is wholly the first one's and no log entry of the second is stored

#### Scenario: Same moment
- **WHEN** both saves pass the check before either writes
- **THEN** one answers 303 and the other HTTP 409

#### Scenario: Version missing or wrong
- **WHEN** a valid edit is posted without a version, or with `x`
- **THEN** the answer is HTTP 400 with "La bozza inviata non è valida." and nothing is written
