import type { D1Database, D1PreparedStatement } from '@cloudflare/workers-types';
import { describe, expect, it, vi } from 'vitest';
import { createDb, type Db } from './db/index.ts';
import { testDb, recipeWith, ingredientWith, validContent, y } from './content/test-support.ts';
import { writeContent } from './content/write.ts';
import { getIngredient, getRecipe, listCards, listIngredients } from './catalog.ts';

const { db, binding, empty } = await testDb();

it('lists ingredients sorted', async () => {
	await writeContent(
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
	expect(await listIngredients(db)).toEqual([
		{ id: 'aglio', name: 'aglio' },
		{ id: 'pomodoro', name: 'Pomodoro' },
		{ id: 'zucca', name: 'Zucca' }
	]);
});

it('lists nothing from empty tables', async () => {
	expect(await listIngredients(db)).toEqual([]);
});

describe('getIngredient', () => {
	const uses = (...ids: string[]) =>
		`ingredients:\n${ids.map((id) => `  - ingredient: ${id}`).join('\n')}`;

	it('reads the category name, months, origin in written order and allergens', async () => {
		await writeContent(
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
		const found = (await getIngredient(db, 'pomodoro'))!;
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

	it('is undefined for an unknown id', async () => {
		expect(await getIngredient(db, 'nope')).toBeUndefined();
	});

	it('has empty lists for an ingredient with nothing optional and no recipe', async () => {
		await writeContent(db, validContent({ recipes: {} }));
		expect(await getIngredient(db, 'pomodoro')).toMatchObject({
			months: [],
			origin: [],
			allergens: [],
			recipes: []
		});
	});

	it('lists the recipes using it once each, in Italian order, and no other', async () => {
		await writeContent(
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
		expect((await getIngredient(db, 'pomodoro'))!.recipes).toEqual([
			{ id: 'aglio-olio', title: 'Pasta aglio e olio' },
			{ id: 'zuppa', title: 'Zuppa' }
		]);
		expect((await getIngredient(db, 'aglio'))!.recipes).toEqual([{ id: 'torta', title: 'Torta' }]);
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
	const read = async (text = full) => {
		await empty();
		await writeContent(
			db,
			validContent({ lists: { units }, ingredients, recipes: { pasta: text } })
		);
		return (await getRecipe(db, 'pasta'))!;
	};

	it('reads the recipe row and the course name', async () => {
		expect(await read()).toMatchObject({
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

	it('reads the lines in written order with quantity, unit and note', async () => {
		expect((await read()).ingredients).toEqual([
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

	it('reads tools and steps in written order', async () => {
		const found = await read();
		expect(found.tools).toEqual(['Padella', 'Forno']);
		expect(found.steps).toEqual([
			{ text: 'Secondo', group: null },
			{ text: 'Primo', group: null }
		]);
	});

	it('reads the groups of lines and steps in written order', async () => {
		const found = await read(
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

	it('gives each allergen of the ingredients once', async () => {
		expect([...(await read()).allergens].sort()).toEqual(['gluten', 'milk']);
	});

	it('has no allergens when the ingredients have none', async () => {
		expect((await read(recipeWith())).allergens).toEqual([]);
	});

	it('derives the diet from the ingredients', async () => {
		expect((await read()).diet).toBe('none');
		expect((await read(recipeWith())).diet).toBe('vegan');
		expect(
			(await read(recipeWith('ingredients:\n  - ingredient: aglio\n  - ingredient: aglio'))).diet
		).toBe('vegetarian');
	});

	it('is undefined for an unknown id', async () => {
		expect(await getRecipe(db, 'nope')).toBeUndefined();
	});

	describe('listCards', () => {
		it('gives only the card fields, with each ingredient once in first-appearance order', async () => {
			await writeContent(
				db,
				validContent({
					lists: { units },
					ingredients,
					recipes: { pasta: full },
					photos: { recipes: ['pasta.webp'] }
				})
			);
			const [card] = await listCards(db);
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

		it('sorts the cards by index key', async () => {
			await writeContent(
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
			expect((await listCards(db)).map((c) => c.id)).toEqual(['zuppa', 'bigne', 'pane']);
		});

		it('is empty without recipes', async () => {
			expect(await listCards(db)).toEqual([]);
		});
	});
});

describe('bounded calls to D1', () => {
	/** `db` on a binding that counts its calls: a batch is one, and so is a statement run alone. */
	const counted = () => {
		const calls = vi.fn();
		const originals = new WeakMap<object, D1PreparedStatement>();
		const wrap = (original: D1PreparedStatement): object => {
			const run = (method: 'all' | 'raw' | 'run' | 'first') => () => {
				calls();
				return (original[method] as () => unknown)();
			};
			const wrapped = {
				bind: (...params: unknown[]) => {
					expect(params.length).toBeLessThanOrEqual(100);
					return wrap(original.bind(...params));
				},
				all: run('all'),
				raw: run('raw'),
				run: run('run'),
				first: run('first')
			};
			originals.set(wrapped, original);
			return wrapped;
		};
		const counting = {
			prepare: (query: string) => wrap(binding.prepare(query)),
			batch: (statements: object[]) => {
				calls();
				return binding.batch(statements.map((s) => originals.get(s)!));
			}
		};
		return { calls, db: createDb(counting as unknown as D1Database) };
	};

	it('makes at most 5 for each read with 120 recipes, and lists them all', async () => {
		const ids = ['pomodoro', 'aglio', 'sale'];
		await writeContent(
			db,
			validContent({
				ingredients: Object.fromEntries(ids.map((id) => [id, ingredientWith(`name: ${id}`)])),
				recipes: Object.fromEntries(
					Array.from({ length: 120 }, (_, i) => [
						`r-${i}`,
						recipeWith(
							`title: Ricetta ${i}`,
							`ingredients:\n${ids.map((id) => `  - ingredient: ${id}`).join('\n')}`
						)
					])
				)
			})
		);
		const reads = {
			cards: async (db: Db) => (await listCards(db)).length,
			recipe: async (db: Db) => (await getRecipe(db, 'r-7'))!.ingredients.length,
			ingredient: async (db: Db) => (await getIngredient(db, 'aglio'))!.recipes.length
		};
		const found: Record<string, number> = {};
		for (const [name, read] of Object.entries(reads)) {
			const { calls, db } = counted();
			found[name] = await read(db);
			expect(calls.mock.calls.length, name).toBeGreaterThan(0);
			expect(calls.mock.calls.length, name).toBeLessThanOrEqual(5);
		}
		expect(found).toEqual({ cards: 120, recipe: 3, ingredient: 120 });
	});

	it('gives the card and the page of a recipe the same diet, allergens, course and tools', async () => {
		await writeContent(
			db,
			validContent({
				ingredients: {
					pomodoro: ingredientWith('allergens: [milk, gluten]'),
					aglio: ingredientWith('name: Aglio', 'diet: vegetarian', 'allergens: [celery, milk]')
				},
				recipes: {
					altra: recipeWith('title: Altra'),
					pasta: recipeWith(
						'course: dolce',
						'tools: [padella, forno]',
						'ingredients:\n  - ingredient: pomodoro\n  - ingredient: aglio'
					)
				}
			})
		);
		const card = (await listCards(db)).find((c) => c.id === 'pasta')!;
		const { diet, allergens, courseName, tools } = (await getRecipe(db, 'pasta'))!;
		expect(card).toMatchObject({ diet, allergens, courseName, tools });
		expect(tools).toEqual(['Padella', 'Forno']);
		expect(allergens).toHaveLength(3);
	});
});
