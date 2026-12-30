## ADDED Requirements

### Requirement: Paths of editing content
The site SHALL serve the editing of a recipe at `/modifica/ricetta/<id>`, its screens at `/modifica/ricetta/<id>/<screen>` and its entry screens at `/modifica/ricetta/<id>/<list>/<number>/<field>`. The paths SHALL be built only through `editFlowPath(kind, id)`, `editScreenPath(kind, id, screen)` and `editEntryPath(kind, id, list, number, field)` of `src/lib/urls.ts`.

#### Scenario: Paths built
- **WHEN** `editFlowPath('recipe', 'torta')`, `editScreenPath('recipe', 'torta', 'title')` and `editEntryPath('recipe', 'torta', 'steps', 1, 'text')` are called
- **THEN** they are `/modifica/ricetta/torta`, `/modifica/ricetta/torta/title` and `/modifica/ricetta/torta/steps/1/text`
