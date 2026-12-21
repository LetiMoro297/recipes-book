## ADDED Requirements

### Requirement: Paths of adding content
The site SHALL serve the adding of content (capability `site-add-wizard`) at `/aggiungi` for the choice page, `/aggiungi/<kind>` with `<kind>` `ricetta` or `ingrediente`, and `/aggiungi/<kind>/<screen>` for one screen. The paths SHALL be built only through `addPath`, `addFlowPath(kind)` and `addScreenPath(kind, screen)` of `src/lib/urls.ts` (kind `recipe` or `ingredient`), and the kind in a route SHALL be matched by the matcher `addKind`.

#### Scenario: Paths built
- **WHEN** `addPath` is read and `addFlowPath('recipe')`, `addFlowPath('ingredient')` and `addScreenPath('recipe', 'prep_minutes')` are called
- **THEN** they are `/aggiungi`, `/aggiungi/ricetta`, `/aggiungi/ingrediente` and `/aggiungi/ricetta/prep_minutes`

#### Scenario: Kind matcher
- **WHEN** the route matcher `addKind` is given `ricetta`, `ingrediente`, `recipe` and the empty text
- **THEN** it accepts the first two and refuses the others

#### Scenario: Choice page uses them
- **WHEN** `GET /aggiungi` is requested
- **THEN** its two links are exactly `addFlowPath('recipe')` and `addFlowPath('ingredient')`
