import { expect, it } from 'vitest';
import { recipeWith, ingredientWith, rows, testDb, validContent } from './content/test-support.ts';
import { writeContent } from './content/write.ts';
import { findPhoto } from './photos.ts';

const { db } = await testDb();
const files = {
	'/content/photos/recipes/pasta.webp': 'pasta-asset',
	'/content/photos/ingredients/aglio.webp': 'aglio-asset',
	'/content/photos/recipes/torta.webp': 'torta-asset'
};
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
			photos: { recipes: ['pasta.webp', 'aglio.webp'], ingredients: ['aglio.webp'] }
		})
	);

it('finds the photo of a recipe and of an ingredient, each only among those of its kind', async () => {
	await load();
	expect(await findPhoto(db, files, 'recipes', 'pasta')).toBe('pasta-asset');
	expect(await findPhoto(db, files, 'ingredients', 'aglio')).toBe('aglio-asset');
	expect(await findPhoto(db, files, 'recipes', 'aglio')).toBeUndefined();
});

it('finds nothing for an unknown id, an item without photo or a photo not in the build', async () => {
	await load();
	for (const id of ['nope', '..', '../recipes/pasta', '', 'torta'])
		expect(await findPhoto(db, files, 'recipes', id), id).toBeUndefined();
	expect(await findPhoto(db, {}, 'recipes', 'pasta')).toBeUndefined();
});

it('never leaves the photos of its kind through a stored name', async () => {
	await load();
	for (const name of ['../ingredients/aglio.webp', '/etc/hosts', 'constructor', '..', '.']) {
		await rows(db, `update recipe set photo = '${name}' where id = 'pasta'`);
		expect(await findPhoto(db, files, 'recipes', 'pasta'), name).toBeUndefined();
	}
});
