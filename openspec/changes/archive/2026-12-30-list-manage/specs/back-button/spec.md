## MODIFIED Requirements

### Requirement: Back button parent page
The button SHALL go up one level, decided by the address alone and never by the history: from a recipe page to `/schedario`, from an ingredient page to `/ingredienti`, from any screen of the add wizard to `/aggiungi`, from any screen of an edit to the page of the recipe or ingredient edited, from the page of a list entry to `/gestione`, from `/schedario`, `/ingredienti`, `/aggiungi`, `/gestione` and any error page to `/`.

#### Scenario: Parent of each address (checked on the pure function)
- **WHEN** the parent is computed for `/ricette/pasta-aglio-olio`, `/ingredienti/aglio`, `/aggiungi/ricetta/title`, `/aggiungi/ricetta/ingredients/1/quantity`, `/aggiungi/ingrediente/riepilogo`, `/schedario`, `/ingredienti` and `/aggiungi`
- **THEN** the results are, in order: `/schedario`, `/ingredienti`, `/aggiungi`, `/aggiungi`, `/aggiungi`, `/`, `/`, `/`

#### Scenario: Parent of an edit (checked on the pure function)
- **WHEN** the parent is computed for `/modifica/ricetta/torta/riepilogo`, `/modifica/ricetta/torta/ingredients/1/quantity` and `/modifica/ingrediente/aglio/name`
- **THEN** the results are `/ricette/torta`, `/ricette/torta` and `/ingredienti/aglio`

#### Scenario: Parent of the management pages (checked on the pure function)
- **WHEN** the parent is computed for `/gestione/unita/cucchiaio` and `/gestione`
- **THEN** the results are `/gestione` and `/`

#### Scenario: Not through history (manual)
- **WHEN** an ingredient page is opened, then one of its recipes, and the button is pressed twice
- **THEN** `/schedario` is shown with no card open, then the home; manual step in `docs/manual-steps.md`

#### Scenario: Draft kept (manual)
- **WHEN** three screens of a recipe are answered, the button is pressed on the fourth and "Riprendi la ricetta iniziata" is chosen
- **THEN** `/aggiungi` is shown after the press, and resuming shows the fourth screen with the three answers kept; manual step in `docs/manual-steps.md`
