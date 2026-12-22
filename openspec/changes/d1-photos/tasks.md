## 1. Schema

- [ ] 1.1 Add `recipe_photo` and `ingredient_photo` to `src/lib/server/db/schema.ts` and generate the migration; test the scenarios of "Photo bytes tables" in `schema.test.ts`

## 2. First load

- [ ] 2.1 Make the content reader provide the photo bytes and report a photo over 400 000 bytes; adapt `types.ts`, `test-support.ts`, and test the limit (400 000 and 400 001) in `read.test.ts` / `validate.test.ts`
- [ ] 2.2 Write the photo rows in the import's batch and add the tables to `contentTables`; test stored bytes, absence of rows, all-or-nothing and the repository content in `import.test.ts` / `write.test.ts`

## 3. Serving

- [ ] 3.1 Read the photo from D1 in `src/lib/server/photos.ts` and the `/foto` route, remove the glob; rewrite `photos.test.ts` and adapt `photo.test.ts` (bytes, 404 cases, same id in both kinds, headers)
- [ ] 3.2 Update `e2e/support.ts` (`serve` takes photo bytes, any id) and the photo tests of `e2e/site.spec.ts`: a 400 000-byte photo not in the repository is served, 404 cases, every repository photo; run `site.spec.ts` and `site-command.spec.ts`
- [ ] 3.3 Add to `e2e/bundle.spec.ts` the check that the build output holds no repository photo, raw or base64; run it

## 4. Documentation and checks

- [ ] 4.1 Update `docs/content.md` (photos stored by the first load, size limit, no rebuild wording) and `README.md` (an already loaded database must be deleted to get the photos); check `docs/manual-steps.md` for text made wrong
- [ ] 4.2 Run the local checks and `npm run content:import` on a fresh `D1_STATE_PATH` inside the repository (deleted afterwards)
