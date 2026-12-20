## REMOVED Requirements

### Requirement: Shared Italian labels
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: Shared label module
The Italian texts for the codes of `src/lib/content-codes.ts` SHALL be defined once, in `src/lib/labels.ts`, a module with no server-only imports so that server and client code can use it. It SHALL define a text for every code of each list, with no code left without a text (a missing code is a type error). Pages SHALL take these texts from the module and SHALL NOT repeat them.

#### Scenario: Every code has a text
- **WHEN** the labels are compared with the lists of `src/lib/content-codes.ts`
- **THEN** there is a cost text for each of the 3 costs, an allergen text for each of the 14 allergens, a diet label for `vegan` and `vegetarian`, and exactly 12 distinct month names; the type check fails if a code is added to a list without its text

### Requirement: Diet labels
`src/lib/labels.ts` SHALL define the diet labels as masculine and feminine forms, in lowercase: `vegan` → "vegano"/"vegana", `vegetarian` → "vegetariano"/"vegetariana". `none` has no label (a dish that is neither vegan nor vegetarian is not labelled).

#### Scenario: Diet forms
- **WHEN** the diet label of `vegan` and of `vegetarian` is asked in the masculine and in the feminine form
- **THEN** the answers are "vegano", "vegana", "vegetariano", "vegetariana"; asked for `none` the answer is `undefined`

### Requirement: Allergen labels
`src/lib/labels.ts` SHALL define the allergen labels: `gluten` "Glutine", `crustaceans` "Crostacei", `eggs` "Uova", `fish` "Pesce", `peanuts` "Arachidi", `soy` "Soia", `milk` "Latte", `nuts` "Frutta a guscio", `celery` "Sedano", `mustard` "Senape", `sesame` "Sesamo", `sulphites` "Anidride solforosa e solfiti", `lupin` "Lupini", `molluscs` "Molluschi".

#### Scenario: Allergen texts
- **WHEN** the labels of the 14 allergens are read
- **THEN** they are exactly the texts listed in the requirement, with the codes `gluten`, `crustaceans`, `eggs`, `fish`, `peanuts`, `soy`, `milk`, `nuts`, `celery`, `mustard`, `sesame`, `sulphites`, `lupin` and `molluscs`

### Requirement: Cost and month labels
`src/lib/labels.ts` SHALL define the cost labels: `low` → "Costo basso", `medium` → "Costo medio", `high` → "Costo alto". It SHALL define the 12 Italian month names in lowercase, January first ("gennaio" … "dicembre"), addressed by the month number 1-12 of the content files.

#### Scenario: Texts
- **WHEN** the cost of `medium`, the allergen `nuts`, the allergen `sulphites` and the month 1 and 12 are asked
- **THEN** the answers are "Costo medio", "Frutta a guscio", "Anidride solforosa e solfiti", "gennaio" and "dicembre"
