## ADDED Requirements

### Requirement: Recipe title casing
The core SHALL give, for a trimmed recipe title, the kept title (its first character upper case, the rest as typed) and a suggested title (the same with every other character lower case). The suggestion SHALL exist only when it differs from the kept title. Ids are not affected by casing.

#### Scenario: Initial capitalised, no suggestion
- **WHEN** the title is `torta al limone`, `Torta al limone` or `éclair al caffè`
- **THEN** the kept titles are "Torta al limone", "Torta al limone" and "Éclair al caffè", with no suggestion

#### Scenario: Words with a capital or all caps
- **WHEN** the title is `torta Sacher`, `Torta al Cioccolato`, `TORTA AL LIMONE` or `Pasta all'Amatriciana`
- **THEN** the kept titles are "Torta Sacher", "Torta al Cioccolato", "TORTA AL LIMONE" and "Pasta all'Amatriciana", and the suggestions "Torta sacher", "Torta al cioccolato", "Torta al limone" and "Pasta all'amatriciana"
