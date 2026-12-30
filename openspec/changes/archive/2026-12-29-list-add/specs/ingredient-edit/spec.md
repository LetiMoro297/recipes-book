## MODIFIED Requirements

### Requirement: Same ingredient screens as adding
Editing SHALL use the screens of adding an ingredient, with the same questions, hints, inputs and checks, without the line "Domanda N di M". All links SHALL stay under `/modifica/ingrediente/<id>`. "Avanti" SHALL open the first screen not done, or the summary, and "Precedente" the summary; on a new category's name screen (capability `list-entries`) both move as in adding. Every screen can be opened at any time.

#### Scenario: One answer changed
- **WHEN** "Modifica" of "Costo?" is followed, another cost is chosen and "Avanti" is pressed
- **THEN** the summary opens with the new cost

#### Scenario: A question
- **WHEN** the screen `name` is rendered for the edit of "Aglio"
- **THEN** it has the question, hint and input of adding, the input holds `Aglio`, and there is no "Domanda" line

#### Scenario: Back from a new category
- **WHEN** "Precedente" is pressed on the name screen of a new category in an ingredient edit
- **THEN** the category screen is shown again, not the summary
