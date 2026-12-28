## ADDED Requirements

### Requirement: Back button covers no control
On every page with the back button, scrolled to its end, no content of the page SHALL be under the button: the content ends above it, at 360 px too. So every control can be clicked or tapped.

#### Scenario: Room under the content
- **WHEN** the global stylesheet and the style of the back button are read
- **THEN** the bottom padding of the page content is at least the button's distance from the bottom plus its height (4.5rem)

#### Scenario: Wizard on a narrow phone
- **WHEN** at 360 px wide the screens of the add wizard are answered by clicking "Avanti" or "Salta", and the summary's "Salva la ricetta" is clicked
- **THEN** every click reaches its button and the recipe is saved; checked by the browser tests (`tests/e2e/browser/`)
