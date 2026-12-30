## MODIFIED Requirements

### Requirement: Return to the summary
In an edit, "Avanti" on a question, list or new-ingredients screen SHALL open the first screen not done, or the summary when all are done. "Precedente" SHALL keep a valid answer, drop a wrong one and open the summary. Inside an entry, and on a new entry's text screens (capability `list-entries`), the buttons move as in adding.

#### Scenario: One answer changed
- **WHEN** "Modifica" of "Per quante persone?" is followed, `6` is typed and "Avanti" is pressed
- **THEN** the summary opens and shows 6

#### Scenario: Groups turned on
- **WHEN** the ingredient groups go from "No" to "Sì" and "Avanti" is pressed
- **THEN** the ingredient list opens, with each line to complete

#### Scenario: New ingredient
- **WHEN** a line with the new ingredient "Peperoncino" is added and "Avanti" is pressed on the list
- **THEN** the screen of the new ingredients opens, and once it is described "Avanti" opens the summary

#### Scenario: Back from a new entry
- **WHEN** "Precedente" is pressed on the name screen of a new course in an edit
- **THEN** the course screen is shown again, not the summary
