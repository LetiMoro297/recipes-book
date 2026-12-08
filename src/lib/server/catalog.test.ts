import { afterEach, expect, it } from 'vitest';
import type { Db } from './db/index.ts';
import { migratedDb, recipeWith, ingredientWith, validContent } from './content/test-support.ts';
import { replaceContent } from './content/write.ts';
import { listIngredients, listRecipes } from './catalog.ts';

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
