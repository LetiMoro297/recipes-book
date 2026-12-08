import { afterEach, describe, expect, it } from 'vitest';
import type { Db } from './db/index.ts';
import { migratedDb, recipeWith, ingredientWith, validContent } from './content/test-support.ts';
import { replaceContent } from './content/write.ts';
import { getIngredient, listIngredients, listRecipes } from './catalog.ts';

let db: Db;
afterEach(() => db.$client.close());

it('lists recipes and ingredients sorted', () => {
	db = migratedDb();
	replaceContent(
		db,
		validContent({
			recipes: {
				zuppa: recipeWith('title: zuppa'),
				'pasta-aglio-olio': recipeWith('title: Pasta aglio e olio'),
				torta: recipeWith('title: Àcini di torta')
			},
			ingredients: {
				pomodoro: ingredientWith(),
				aglio: ingredientWith('name: aglio'),
				zucca: ingredientWith('name: Zucca')
			}
		})
	);
	expect(listRecipes(db)).toEqual([
		{ id: 'torta', title: 'Àcini di torta' },
		{ id: 'pasta-aglio-olio', title: 'Pasta aglio e olio' },
		{ id: 'zuppa', title: 'zuppa' }
	]);
	expect(listIngredients(db)).toEqual([
		{ id: 'aglio', name: 'aglio' },
		{ id: 'pomodoro', name: 'Pomodoro' },
		{ id: 'zucca', name: 'Zucca' }
	]);
});

it('lists nothing from empty tables', () => {
	db = migratedDb();
	expect(listRecipes(db)).toEqual([]);
	expect(listIngredients(db)).toEqual([]);
});

describe('getIngredient', () => {
	const uses = (...ids: string[]) =>
		`ingredients:\n${ids.map((id) => `  - ingredient: ${id}`).join('\n')}`;

	it('reads the category name, months, origin in written order and allergens', () => {
		db = migratedDb();
		replaceContent(
			db,
			validContent({
				ingredients: {
					pomodoro: ingredientWith(
						'category: latticini',
						'months: [12, 1, 6]',
						'origin: [FR, IT, ES]',
						'allergens: [milk, gluten]'
					)
				}
			})
		);
		const found = getIngredient(db, 'pomodoro')!;
		expect(found).toMatchObject({
			id: 'pomodoro',
			name: 'Pomodoro',
			categoryName: 'Latticini',
			cost: 'low',
			diet: 'vegan',
			months: [1, 6, 12],
			origin: ['FR', 'IT', 'ES']
		});
		expect([...found.allergens].sort()).toEqual(['gluten', 'milk']);
	});

	it('is undefined for an unknown id', () => {
		db = migratedDb();
		expect(getIngredient(db, 'nope')).toBeUndefined();
	});

	it('has empty lists for an ingredient with nothing optional and no recipe', () => {
		db = migratedDb();
		replaceContent(db, validContent({ recipes: {} }));
		expect(getIngredient(db, 'pomodoro')).toMatchObject({
			months: [],
			origin: [],
			allergens: [],
			recipes: []
		});
	});

	it('lists the recipes using it once each, in Italian order, and no other', () => {
		db = migratedDb();
		replaceContent(
			db,
			validContent({
				ingredients: { pomodoro: ingredientWith(), aglio: ingredientWith('name: Aglio') },
				recipes: {
					zuppa: recipeWith('title: Zuppa', uses('pomodoro')),
					'aglio-olio': recipeWith('title: Pasta aglio e olio', uses('pomodoro', 'pomodoro')),
					torta: recipeWith('title: Torta', uses('aglio'))
				}
			})
		);
		expect(getIngredient(db, 'pomodoro')!.recipes).toEqual([
			{ id: 'aglio-olio', title: 'Pasta aglio e olio' },
			{ id: 'zuppa', title: 'Zuppa' }
		]);
		expect(getIngredient(db, 'aglio')!.recipes).toEqual([{ id: 'torta', title: 'Torta' }]);
	});
});
