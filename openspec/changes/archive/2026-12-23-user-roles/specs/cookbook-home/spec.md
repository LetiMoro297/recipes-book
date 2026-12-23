## MODIFIED Requirements

### Requirement: Add button on the home
For a user who can add (capability `user-levels`) the home SHALL show a plain link to `/aggiungi` (`addPath`) after the box link, reading "+ Aggiungi", with the accessible name "Aggiungi": the "+" is hidden from assistive technology. "Aggiungi" comes from `src/lib/labels.ts` (`addLabel`). Other users SHALL not get it. No other page shows this button, the error page shown at `/` included.

#### Scenario: Markup
- **WHEN** `GET /` is requested over HTTP by a user who can add
- **THEN** the page content has, after the box link, one `a` with `href="/aggiungi"` holding "+" in an element with `aria-hidden="true"` followed by the text "Aggiungi", with no `aria-label`

#### Scenario: Reader
- **WHEN** a `read` user requests `GET /`
- **THEN** the HTML has the box link and no link to `/aggiungi`

#### Scenario: Only on the home
- **WHEN** `GET /schedario`, `GET /ingredienti`, `GET /aggiungi` and `GET /no-such-page` are requested over HTTP
- **THEN** none of the HTML has a link to `/aggiungi` whose content starts with "+"

#### Scenario: Without JavaScript and by keyboard (manual)
- **WHEN** Tab is pressed on the home until the button has focus, then Enter is pressed; then the same click is made with JavaScript disabled
- **THEN** the focus reaches it after the box, with a visible indicator, and both times `/aggiungi` opens; manual step in `docs/manual-steps.md`
