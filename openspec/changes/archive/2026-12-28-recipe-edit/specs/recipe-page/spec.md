## ADDED Requirements

### Requirement: Edit link
For who can edit, the recipe page SHALL show a link "Modifica" to `/modifica/ricetta/<id>/riepilogo`, on the line of the course and the diet badge. For anyone else the page SHALL have no such link and no empty space in its place.

#### Scenario: By level
- **WHEN** the page of `torta` is requested by users with the levels `read`, `add` and `edit`, and by the owner
- **THEN** only the last two get the link, with `href="/modifica/ricetta/torta/riepilogo"`

#### Scenario: Look and phone (manual)
- **WHEN** the page of a recipe with a diet badge is opened by an editor at 360 and at 1280 pixels wide
- **THEN** the link is easy to tap and nothing overflows; manual step in `docs/manual-steps.md`
