import { expect, it } from 'vitest';
import { recipeWith, ingredientWith, testDb, validContent } from './content/test-support.ts';
import { writeContent } from './content/write.ts';
import { findPhoto } from './photos.ts';

const { db } = await testDb();
const load = () =>
	writeContent(
		db,
		validContent({
			recipes: {
				pasta: recipeWith(),
				torta: recipeWith('title: Torta'),
				aglio: recipeWith('title: Aglio')
			},
			ingredients: { pomodoro: ingredientWith(), aglio: ingredientWith('name: Aglio') },
			// The test support gives a photo its name as bytes.
			photos: { recipes: ['pasta.webp'], ingredients: ['aglio.webp'] }
		})
	);
const text = async (...args: Parameters<typeof findPhoto>) => {
	const bytes = await findPhoto(...args);
	return bytes && Buffer.from(bytes).toString();
};

it('finds the photo of a recipe and of an ingredient, each only among those of its kind', async () => {
	await load();
	expect(await text(db, 'recipes', 'pasta')).toBe('pasta.webp');
	expect(await text(db, 'ingredients', 'aglio')).toBe('aglio.webp');
	expect(await text(db, 'recipes', 'aglio')).toBeUndefined();
});

it('finds nothing for an unknown id or an item without photo', async () => {
	await load();
	for (const id of ['nope', '..', '../recipes/pasta', '', 'torta'])
		expect(await findPhoto(db, 'recipes', id), id).toBeUndefined();
});
