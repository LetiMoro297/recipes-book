## MODIFIED Requirements

### Requirement: Box click while a page is loading
A click that would open the box ("Box opening click") while another navigation from the home is still loading SHALL first cancel that navigation, then play the opening as usual: its page never shows, and leaving during the opening cancels it as usual. The exception is a pending browser Back, pending until a page shows, whatever was clicked since: every box click then opens `/schedario` with no animation ("Box click decision") and replaces no history entry.

#### Scenario: Box click while a link is loading (manual)
- **WHEN** with the network throttled so that `/aggiungi` and `/ingredienti` take more than 2 seconds, "+ Aggiungi" is clicked on the home and then the box; then the same choosing "Ingredienti" from the menu before the box
- **THEN** each time the box opens with its lid movement and zoom, `/schedario` shows, the page chosen first never does, and one Back returns to the home with the box closed and at rest; manual step in `docs/manual-steps.md`

#### Scenario: Leaving again during that opening (manual)
- **WHEN** with the same throttling "+ Aggiungi" is clicked, then the box, and during the opening "Ingredienti" is chosen from the menu
- **THEN** `/ingredienti` shows and stays: neither `/aggiungi` nor `/schedario` shows; manual step in `docs/manual-steps.md`

#### Scenario: Box click while Back is loading (manual)
- **WHEN** on a home reached from `/ingredienti`, with the same throttling, the browser's Back is pressed and then the box is clicked twice before `/schedario` shows
- **THEN** the box never moves, `/schedario` opens, and one Back from it returns to `/ingredienti`; manual step in `docs/manual-steps.md`

#### Scenario: Another link, then the box, while Back is loading (manual)
- **WHEN** on a home reached from `/ingredienti`, with the same throttling, the browser's Back is pressed, then "+ Aggiungi" is clicked, then the box
- **THEN** the box does not move, `/schedario` opens, `/aggiungi` never shows, and one Back returns to `/ingredienti`; manual step in `docs/manual-steps.md`

#### Scenario: Pending Back (checked on the pure function)
- **WHEN** whether a Back is pending is computed for: no pending navigation at `/`; a pending `link` navigation at `/`; a pending `popstate` at `/ingredienti`; a pending `popstate` at `/`; a pending `link` navigation at `/ingredienti`
- **THEN** the results are, in order: no, no, yes, yes, yes
