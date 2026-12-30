import { expect, it } from 'vitest';
import {
	countedDb,
	ingredientWith,
	recipeWith,
	rows,
	testDb,
	validContent
} from '../content/test-support.ts';
import { writeContent } from '../content/write.ts';
import { readIngredientToEdit, readRecipeToEdit } from './stored.ts';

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

it('gives every answer of an ingredient, in one call', async () => {
	await writeContent(
		db,
		validContent({
			ingredients: {
				pomodoro: ingredientWith(
					'description: Rosso.',
					'months: [8, 6]',
					'origin: [IT, FR]',
					'allergens: [soy, milk]'
				)
			}
		})
	);
	await rows(db, "update ingredient set version = 4, photo = 'pomodoro.jpg'");
	const { db: counted, calls } = countedDb(binding);
	expect(await readIngredientToEdit(counted, 'pomodoro')).toStrictEqual({
		id: 'pomodoro',
		version: 4,
		photo: '/foto/ingredienti/pomodoro',
		draft: {
			name: 'Pomodoro',
			category: 'verdura',
			cost: 'low',
			diet: 'vegan',
			description: 'Rosso.',
			months: [6, 8],
			origin: ['IT', 'FR'],
			allergens: ['milk', 'soy']
		}
	});
	expect(calls).toHaveBeenCalledOnce();
});

it('tells the allergens declared none from those never stated', async () => {
	await writeContent(db, validContent());
	const draft = async () => (await readIngredientToEdit(db, 'pomodoro'))?.draft;
	const bare = { name: 'Pomodoro', category: 'verdura', cost: 'low', diet: 'vegan' };
	expect(await draft()).toStrictEqual(bare);
	await rows(db, 'update ingredient set no_allergens = 1');
	expect(await draft()).toStrictEqual({ ...bare, allergens: ['none'] });
	expect(await readIngredientToEdit(db, 'nope')).toBeUndefined();
});
