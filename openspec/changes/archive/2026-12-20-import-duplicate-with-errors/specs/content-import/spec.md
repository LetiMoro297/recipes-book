## MODIFIED Requirements

### Requirement: Uniqueness checks
The import SHALL report as errors a repeated `id` in a list file, and two ingredients, or two entries of the same list file, with the same name ignoring case (the error is reported on the second and names the first). Ingredients are compared whenever their name is valid, even if their file has other errors. The title of a recipe is not required to be unique.

#### Scenario: Duplicates
- **WHEN** two ingredient files have the names `Uova` and `uova`, or `units.yaml` has two entries with the id `g`, or two units named `Grammo` and `grammo`
- **THEN** each duplicate is reported as an error on the second one, naming the first

#### Scenario: Duplicate name, the second file has another error
- **WHEN** `aaa.yaml` has `name: Uova` and `bbb.yaml` has `name: uova` and an invalid `cost`
- **THEN** the import reports the `cost` error and the duplicate name error, both on `bbb.yaml`, the latter naming `aaa.yaml`

#### Scenario: Duplicate name, the first file has another error
- **WHEN** `aaa.yaml` has `name: Uova` and an invalid `cost`, and `bbb.yaml` has `name: uova` and no other error
- **THEN** the import reports the `cost` error on `aaa.yaml` and the duplicate name error on `bbb.yaml`, naming `aaa.yaml`

#### Scenario: Invalid name is not compared
- **WHEN** two ingredient files have an empty `name:`
- **THEN** each reports its own name error and no duplicate error is reported

#### Scenario: Same recipe title
- **WHEN** two recipe files have the same `title`
- **THEN** no error is reported
