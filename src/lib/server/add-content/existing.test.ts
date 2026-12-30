import { expect, it } from 'vitest';
import { countedDb, testDb, validContent } from '../content/test-support.ts';
import { writeContent } from '../content/write.ts';
import { readExisting } from './existing.ts';

const { db, binding } = await testDb();

it('reads the ingredients and whether the recipe exists, with its version, in one call', async () => {
	await writeContent(db, validContent());
	const ingredients = [{ id: 'pomodoro', name: 'Pomodoro', version: 1, deleted: false }];
	const { db: counted, calls } = countedDb(binding);
	expect(await readExisting(counted, 'pasta')).toEqual({
		ingredients,
		recipeExists: true,
		recipeVersion: 1
	});
	expect(calls).toHaveBeenCalledOnce();
	expect(await readExisting(db, 'pomodoro')).toEqual({ ingredients, recipeExists: false });
	expect(await readExisting(db)).toEqual({ ingredients, recipeExists: false });
});
