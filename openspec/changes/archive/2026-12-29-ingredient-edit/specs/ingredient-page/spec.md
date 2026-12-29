## ADDED Requirements

### Requirement: Ingredient edit link
For who can edit, the ingredient page SHALL show a link "Modifica" to `/modifica/ingrediente/<id>/riepilogo`, on the line of the category and the diet badge. For anyone else the page SHALL have no such link and no empty space in its place.

#### Scenario: By level
- **WHEN** the page of `aglio` is requested by users with the levels `read`, `add` and `edit`, and by the owner
- **THEN** only the last two get the link, with `href="/modifica/ingrediente/aglio/riepilogo"`

#### Scenario: Look and phone (manual)
- **WHEN** the page of a vegan ingredient is opened by an editor at 360 and at 1280 pixels wide
- **THEN** the link is easy to tap and nothing overflows; manual step in `docs/manual-steps.md`
