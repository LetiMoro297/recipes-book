import { afterEach, describe, expect, it } from 'vitest';
import type { Db } from './db/index.ts';
import { migratedDb, recipeWith, ingredientWith, validContent, y } from './content/test-support.ts';
import { replaceContent } from './content/write.ts';
import {
	getIngredient,
	getRecipe,
	listCards,
	listIngredientCards,
	listIngredients
} from './catalog.ts';

let db: Db;
afterEach(() => db.$client.close());

it('lists ingredients sorted', () => {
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
	expect(listIngredients(db)).toEqual([
		{ id: 'aglio', name: 'aglio' },
		{ id: 'pomodoro', name: 'Pomodoro' },
		{ id: 'zucca', name: 'Zucca' }
	]);
});

it('lists nothing from empty tables', () => {
	db = migratedDb();
	expect(listIngredients(db)).toEqual([]);
});

describe('listIngredientCards', () => {
	it('reads the card data of the asked ingredients only, each once', () => {
		db = migratedDb();
		replaceContent(
			db,
			validContent({
				ingredients: {
					pomodoro: ingredientWith('category: latticini', 'allergens: [milk, gluten]'),
					aglio: ingredientWith('name: Aglio')
				}
			})
		);
		const found = listIngredientCards(db, ['pomodoro', 'pomodoro', 'nope']);
		expect(found).toEqual([
			{
				id: 'pomodoro',
				name: 'Pomodoro',
				categoryName: 'Latticini',
				diet: 'vegan',
				cost: 'low',
				photo: null,
				allergens: expect.arrayContaining(['milk', 'gluten'])
			}
		]);
		expect(listIngredientCards(db, [])).toEqual([]);
	});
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

describe('getRecipe', () => {
	const units = y('- {id: g, name: g}', '- {id: spicchio, name: spicchio, plural: spicchi}');
	const ingredients = {
		pomodoro: ingredientWith(),
		farina: ingredientWith('name: Farina', 'allergens: [milk, gluten]'),
		aglio: ingredientWith('name: Aglio', 'diet: vegetarian', 'allergens: [milk]'),
		sale: ingredientWith('name: Sale', 'diet: none')
	};
	const full = recipeWith(
		'description: Semplice',
		'course: dolce',
		'cook_minutes: 20',
		'source: Nonna',
		'notes: Buona',
		'tools: [padella, forno]',
		[
			'ingredients:',
			'  - ingredient: aglio',
			'    quantity: 6',
			'    unit: spicchio',
			'    note: tritato',
			'  - ingredient: sale',
			'  - ingredient: farina',
			'    quantity: 2',
			'  - ingredient: aglio',
			'    quantity: 100',
			'    unit: g'
		].join('\n'),
		'steps:\n  - Secondo\n  - Primo'
	);
	const read = (text = full) => {
		db = migratedDb();
		replaceContent(db, validContent({ lists: { units }, ingredients, recipes: { pasta: text } }));
		return getRecipe(db, 'pasta')!;
	};

	it('reads the recipe row and the course name', () => {
		expect(read()).toMatchObject({
			id: 'pasta',
			title: 'Pasta',
			description: 'Semplice',
			servings: 2,
			prepMinutes: 5,
			cookMinutes: 20,
			difficulty: 1,
			courseName: 'Dolce',
			source: 'Nonna',
			notes: 'Buona',
			photo: null
		});
	});

	it('reads the lines in written order with quantity, unit and note', () => {
		expect(read().ingredients).toEqual([
			{
				id: 'aglio',
				name: 'Aglio',
				quantity: 6,
				unit: { name: 'spicchio', plural: 'spicchi' },
				note: 'tritato',
				group: null
			},
			{ id: 'sale', name: 'Sale', quantity: null, unit: null, note: null, group: null },
			{ id: 'farina', name: 'Farina', quantity: 2, unit: null, note: null, group: null },
			{
				id: 'aglio',
				name: 'Aglio',
				quantity: 100,
				unit: { name: 'g', plural: null },
				note: null,
				group: null
			}
		]);
	});

	it('reads tools and steps in written order', () => {
		const found = read();
		expect(found.tools).toEqual(['Padella', 'Forno']);
		expect(found.steps).toEqual([
			{ text: 'Secondo', group: null },
			{ text: 'Primo', group: null }
		]);
	});

	it('reads the groups of lines and steps in written order', () => {
		const found = read(
			recipeWith(
				'ingredients:\n  - {ingredient: farina, group: Impasto}\n  - {ingredient: sale, group: Crema}\n  - {ingredient: aglio, group: Impasto}',
				'steps:\n  - {group: Impasto, text: Uno}\n  - {group: Cottura, text: Due}'
			)
		);
		expect(found.ingredients.map((i) => [i.id, i.group])).toEqual([
			['farina', 'Impasto'],
			['sale', 'Crema'],
			['aglio', 'Impasto']
		]);
		expect(found.steps).toEqual([
			{ text: 'Uno', group: 'Impasto' },
			{ text: 'Due', group: 'Cottura' }
		]);
	});

	it('gives each allergen of the ingredients once', () => {
		expect([...read().allergens].sort()).toEqual(['gluten', 'milk']);
	});

	it('has no allergens when the ingredients have none', () => {
		expect(read(recipeWith()).allergens).toEqual([]);
	});

	it('derives the diet from the ingredients', () => {
		expect(read().diet).toBe('none');
		expect(read(recipeWith()).diet).toBe('vegan');
		expect(
			read(recipeWith('ingredients:\n  - ingredient: aglio\n  - ingredient: aglio')).diet
		).toBe('vegetarian');
	});

	it('is undefined for an unknown id', () => {
		db = migratedDb();
		expect(getRecipe(db, 'nope')).toBeUndefined();
	});

	describe('listCards', () => {
		it('gives only the card fields, with each ingredient once in first-appearance order', () => {
			db = migratedDb();
			replaceContent(
				db,
				validContent({
					lists: { units },
					ingredients,
					recipes: { pasta: full },
					photos: { recipes: ['pasta.jpg'] }
				})
			);
			const [card] = listCards(db);
			expect({ ...card, allergens: [...card.allergens].sort() }).toEqual({
				id: 'pasta',
				title: 'Pasta',
				indexTitle: null,
				diet: 'none',
				photo: 'pasta.webp',
				courseName: 'Dolce',
				prepMinutes: 5,
				cookMinutes: 20,
				difficulty: 1,
				tools: ['Padella', 'Forno'],
				allergens: ['gluten', 'milk'],
				ingredients: [
					{ id: 'aglio', name: 'Aglio' },
					{ id: 'sale', name: 'Sale' },
					{ id: 'farina', name: 'Farina' }
				]
			});
		});

		it('sorts the cards by index key', () => {
			db = migratedDb();
			replaceContent(
				db,
				validContent({
					ingredients,
					recipes: {
						zuppa: recipeWith('title: Zuppa di aglio', 'index_title: aglio'),
						pane: recipeWith('title: Pane'),
						bigne: recipeWith('title: Bignè')
					}
				})
			);
			expect(listCards(db).map((c) => c.id)).toEqual(['zuppa', 'bigne', 'pane']);
		});

		it('is empty without recipes', () => {
			db = migratedDb();
			expect(listCards(db)).toEqual([]);
		});
	});
});
