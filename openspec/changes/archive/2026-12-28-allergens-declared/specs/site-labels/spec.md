## ADDED Requirements

### Requirement: Allergen state texts
`src/lib/labels.ts` SHALL define "Nessuno" (no allergens), "non indicato" (not stated) and the warning "Allergeni incompleti: non indicati per <names>.", the names separated by ", ".

#### Scenario: Warning text
- **WHEN** the warning is asked for "Pasta" and "Uova"
- **THEN** it is "Allergeni incompleti: non indicati per Pasta, Uova."
