## 1. Validation

- [ ] 1.1 In `validate.ts`, make `ingredient()` also return the name and its line when the name field is valid, even if the file has other errors; make `validate` compare those names, keeping the ingredient out of the content when it has other errors. Unit tests in `validate.test.ts`: duplicate with an error in the second file, with an error in the first file, with an invalid name (no duplicate error), and the existing duplicate test still passes.
- [ ] 1.2 Run the local checks.
