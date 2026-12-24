## ADDED Requirements

### Requirement: Inventor and link questions
In the recipe catalogue, `source` SHALL ask "Chi l'ha ideata?" with the hint "Una persona, un libro o un sito.", followed by `link`, which SHALL ask "Link alla ricetta su un altro sito?" with the hint "L'indirizzo della pagina, che inizia con https:// o http://.". Both SHALL be optional `text` fields.

#### Scenario: Catalogue order
- **WHEN** `recipeFields` is read
- **THEN** the keys `course`, `source`, `link`, `notes` follow one another, `source` and `link` optional with these questions and hints

#### Scenario: Link written
- **WHEN** the YAML of a recipe draft with `link: 'https://example.com/pasta'` is produced, and of one with a blank `link`
- **THEN** the first has `link` with that value and the second has no `link`

### Requirement: Web address check
A link SHALL be accepted only when, once trimmed, it is an absolute `http` or `https` address with a host and without spaces; otherwise the error is "Scrivi un indirizzo che inizia con https:// o http://.". The answer check, the check of a stored or posted draft and the import SHALL use the same rule.

#### Scenario: Accepted
- **WHEN** `parseAnswer` reads `  https://www.example.com/ricette/pasta?porzioni=4  ` and `http://example.com` for `link`
- **THEN** both are accepted, trimmed

#### Scenario: Refused
- **WHEN** `parseAnswer` reads `example.com`, `javascript:alert(1)`, `mailto:a@example.com`, `https://` and `https://example.com/a b`
- **THEN** each gives the error above

#### Scenario: Posted draft
- **WHEN** a recipe is posted with `link: 'javascript:alert(1)'`
- **THEN** it is refused with that error on `link` and nothing is written
