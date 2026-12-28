# Spec Delta

## MODIFIED Requirements

### Requirement: Field catalogue
The core SHALL expose a declarative catalogue with one entry per field of a recipe, of an ingredient, of an ingredient line and of a step: key (the YAML key), question and hint in Italian, kind (`text`, `longtext`, `integer`, `number`, `choice`, `choices`, `list`), required or optional, and for a choice its options or its source. Both front ends SHALL use it, so questions and order are identical.

#### Scenario: Every file field is in the catalogue
- **WHEN** the keys of `recipeFields`, `ingredientFields`, `lineFields` and `stepFields` are compared with the fields of `content/templates/recipe.yaml` and `ingredient.yaml`
- **THEN** each field of the files (including `group` and `text`) has exactly one entry, in the order of the templates, `id` and `photo` have none, and the required ones are those the import requires

#### Scenario: Questions are complete
- **WHEN** every entry is read
- **THEN** each has a non-empty question and hint in Italian; a `choice`/`choices` entry has options or a source; an `integer` entry has `min`

#### Scenario: Fixed options
- **WHEN** the options of `cost`, `diet`, `allergens`, `months` and `origin` are read
- **THEN** their values are exactly `costs`, `diets`, `allergens`, 1–12 and `countryCodes` of `content-codes.ts`, each with an Italian label (`labels.ts`)
