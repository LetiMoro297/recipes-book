## Decisions

- **Compare by valid name, not by valid file.** `ingredient()` in `validate.ts` returns nothing when the file has any error, so `validate` skips the name comparison. It will also hand back the name and its line whenever the name field itself is valid, and `validate` compares those names; the ingredient is still left out of the content when it has other errors. Reason: the duplicate is a real error independent of the other ones, and reporting all errors at once is the import's contract.
- **A name is valid when reading it reports no error** (present, a non-empty text). If it is invalid there is nothing to compare, and its own error is already reported.
- **Order and message unchanged.** The duplicate is still reported on the second file, in the order the files are read, naming the first. The first is the first file with a valid name, even if it has other errors.
