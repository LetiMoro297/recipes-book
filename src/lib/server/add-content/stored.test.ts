import { expect, it } from 'vitest';
import { countedDb, recipeWith, rows, testDb, validContent } from '../content/test-support.ts';
import { writeContent } from '../content/write.ts';
import { readRecipeToEdit } from './stored.ts';

const { db, binding } = await testDb();

it('gives every answer of a recipe in the stored order, in one call', async () => {
	await writeContent(
		db,
		validContent({
			recipes: {
				torta: recipeWith(
					'title: Torta al limone',
					'index_title: limone',
					'cook_minutes: 0',
					'source: Nonna',
					'link: https://example.com/torta',
					'notes: Si conserva.',
					'tools: [padella, forno]',
					'ingredients:\n  - {ingredient: pomodoro, quantity: 0.5, unit: g, note: maturi, group: Base}\n  - {ingredient: pomodoro, group: Crema}'
				)
			}
		})
	);
	await rows(db, "update recipe set version = 4, photo = 'torta.jpg'");
	const { db: counted, calls } = countedDb(binding);
	expect(await readRecipeToEdit(counted, 'torta')).toStrictEqual({
		id: 'torta',
		version: 4,
		photo: '/foto/ricette/torta',
		draft: {
			title: 'Torta al limone',
			index_title: 'limone',
			description: 'Semplice',
			servings: 2,
			prep_minutes: 5,
			cook_minutes: 0,
			difficulty: 1,
			course: 'primo',
			source: 'Nonna',
			link: 'https://example.com/torta',
			notes: 'Si conserva.',
			tools: ['padella', 'forno'],
			ingredients: [
				{ ingredient: 'pomodoro', quantity: 0.5, unit: 'g', note: 'maturi', group: 'Base' },
				{ ingredient: 'pomodoro', group: 'Crema' }
			],
			steps: [{ text: 'Cuocere' }],
			lines_grouped: true,
			steps_grouped: false,
			new_ingredients: {}
		}
	});
	expect(calls).toHaveBeenCalledOnce();
});

it('leaves out the skipped answers, and keeps a value no longer allowed', async () => {
	await writeContent(db, validContent());
	await rows(db, 'update recipe set servings = 99');
	const found = await readRecipeToEdit(db, 'pasta');
	expect(found?.photo).toBeUndefined();
	expect(found?.draft).toStrictEqual({
		title: 'Pasta',
		description: 'Semplice',
		servings: 99,
		prep_minutes: 5,
		difficulty: 1,
		course: 'primo',
		ingredients: [{ ingredient: 'pomodoro' }],
		steps: [{ text: 'Cuocere' }],
		lines_grouped: false,
		steps_grouped: false,
		new_ingredients: {}
	});
	expect(await readRecipeToEdit(db, 'nope')).toBeUndefined();
});
