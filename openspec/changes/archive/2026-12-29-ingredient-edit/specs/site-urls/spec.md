## ADDED Requirements

### Requirement: Paths of editing an ingredient
The site SHALL serve the editing of an ingredient at `/modifica/ingrediente/<id>` and its screens at `/modifica/ingrediente/<id>/<screen>`, built only through `editFlowPath(kind, id)` and `editScreenPath(kind, id, screen)` of `src/lib/urls.ts`.

#### Scenario: Paths built
- **WHEN** `editFlowPath('ingredient', 'aglio')` and `editScreenPath('ingredient', 'aglio', 'name')` are called
- **THEN** they are `/modifica/ingrediente/aglio` and `/modifica/ingrediente/aglio/name`
