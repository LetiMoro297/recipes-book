import { describe, expect, it } from 'vitest';
import {
	ingredientWith,
	recipeWith,
	rows as rowsOf,
	testDb,
	validContent,
	y
} from './test-support.ts';
import { writeContent } from './write.ts';

const { db } = await testDb();
const rows = (query: string) => rowsOf(db, query);

const full = {
	ingredients: {
		pomodoro: ingredientWith(
			'months: [6, 7]',
			'origin: [IT, ES]',
			'allergens: [celery, milk]',
			'description: Rosso'
		),
		basilico: ingredientWith('name: Basilico')
	},
	recipes: {
		pasta: recipeWith(
			'cook_minutes: 10',
			'tools: [padella, forno]',
			[
				'ingredients:',
				'  - ingredient: pomodoro',
				'    quantity: 0.5',
				'    unit: g',
				'  - ingredient: basilico',
				'    note: q.b.'
			].join('\n'),
			'steps:\n  - Uno\n  - Due\n  - Tre'
		),
		pizza: recipeWith('title: Pizza', 'course: dolce')
	}
};

describe('writeContent', () => {
	it('stores the groups of lines and steps, null without', async () => {
		const grouped = recipeWith(
			'ingredients:\n  - {ingredient: pomodoro, group: Impasto}\n  - {ingredient: pomodoro, group: Crema}',
			'steps:\n  - {group: Impasto, text: Uno}\n  - {group: Crema, text: Due}'
		);
		await writeContent(db, validContent({ recipes: { pasta: grouped, pizza: recipeWith() } }));
		const groups = (table: string) =>
			rows(`select recipe_id, group_name from ${table} order by recipe_id, position`);
		const expected = [
			{ recipe_id: 'pasta', group_name: 'Impasto' },
			{ recipe_id: 'pasta', group_name: 'Crema' },
			{ recipe_id: 'pizza', group_name: null }
		];
		expect(await groups('recipe_ingredient')).toEqual(expected);
		expect(await groups('recipe_step')).toEqual(expected);
	});

	it('writes every file with its children in the written order', async () => {
		await writeContent(db, validContent(full));
		expect(await rows('select id, position from ingredient_category order by position')).toEqual([
			{ id: 'verdura', position: 0 },
			{ id: 'latticini', position: 1 }
		]);
		expect(await rows('select id, position from course order by position')).toEqual([
			{ id: 'primo', position: 0 },
			{ id: 'dolce', position: 1 }
		]);
		expect(await rows('select month from ingredient_month')).toEqual([{ month: 6 }, { month: 7 }]);
		expect(await rows('select position, country from ingredient_origin order by position')).toEqual(
			[
				{ position: 0, country: 'IT' },
				{ position: 1, country: 'ES' }
			]
		);
		expect(await rows('select allergen from ingredient_allergen')).toHaveLength(2);
		expect(await rows("select no_allergens from ingredient where id = 'pomodoro'")).toEqual([
			{ no_allergens: 0 }
		]);
		expect(
			await rows(
				"select position, tool_id from recipe_tool where recipe_id = 'pasta' order by position"
			)
		).toEqual([
			{ position: 0, tool_id: 'padella' },
			{ position: 1, tool_id: 'forno' }
		]);
		expect(
			await rows(
				"select position, ingredient_id, quantity, unit_id, note from recipe_ingredient where recipe_id = 'pasta' order by position"
			)
		).toEqual([
			{ position: 0, ingredient_id: 'pomodoro', quantity: 0.5, unit_id: 'g', note: null },
			{ position: 1, ingredient_id: 'basilico', quantity: null, unit_id: null, note: 'q.b.' }
		]);
		expect(
			await rows(
				"select position, text from recipe_step where recipe_id = 'pasta' order by position"
			)
		).toEqual([
			{ position: 0, text: 'Uno' },
			{ position: 1, text: 'Due' },
			{ position: 2, text: 'Tre' }
		]);
		expect(
			await rows("select cook_minutes, source, author, photo from recipe where id = 'pizza'")
		).toEqual([{ cook_minutes: null, source: null, author: 'Letizia', photo: null }]);
		expect(await rows('PRAGMA foreign_key_check')).toEqual([]);
	});

	it('stores the plural of a unit, null without', async () => {
		const units = y('- {id: s, name: s, plural: ss}', '- {id: g, name: g}');
		await writeContent(db, validContent({ lists: { units } }));
		expect(await rows('select id, plural from unit order by id')).toEqual([
			{ id: 'g', plural: null },
			{ id: 's', plural: 'ss' }
		]);
	});

	it('sets the photo columns and stores the bytes of those photos only', async () => {
		const content = validContent({
			...full,
			photos: { recipes: ['pasta.webp'], ingredients: ['pomodoro.webp'] }
		});
		await writeContent(db, content);
		expect(await rows('select id, photo from recipe order by id')).toEqual([
			{ id: 'pasta', photo: 'pasta.webp' },
			{ id: 'pizza', photo: null }
		]);
		expect(await rows('select id, photo from ingredient order by id')).toEqual([
			{ id: 'basilico', photo: null },
			{ id: 'pomodoro', photo: 'pomodoro.webp' }
		]);
		// The test support gives a photo its name as bytes.
		const data = (name: string) => Buffer.from(name).toString('base64');
		expect(await rows('select * from recipe_photo')).toEqual([
			{ recipe_id: 'pasta', data: data('pasta.webp') }
		]);
		expect(await rows('select * from ingredient_photo')).toEqual([
			{ ingredient_id: 'pomodoro', data: data('pomodoro.webp') }
		]);
	});

	it('stores the index title as written, or null when there is none', async () => {
		await writeContent(
			db,
			validContent({
				recipes: {
					pasta: recipeWith('title: Pasta aglio e olio', 'index_title: "  aglio e olio  "'),
					zuppa: recipeWith('title: Zuppa di farro')
				}
			})
		);
		expect(await rows('select id, index_title from recipe order by id')).toEqual([
			{ id: 'pasta', index_title: 'aglio e olio' },
			{ id: 'zuppa', index_title: null }
		]);
	});
});
