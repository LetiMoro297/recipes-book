import { afterEach, describe, expect, it } from 'vitest';
import type { Db } from '../db/index.ts';
import { dump, ingredientWith, migratedDb, recipeWith, validContent, y } from './test-support.ts';
import { replaceContent } from './write.ts';

let db: Db;
afterEach(() => db.$client.close());

const rows = (sql: string) => db.$client.prepare(sql).all();
const migrations = () => rows('select * from __drizzle_migrations');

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

describe('replaceContent', () => {
	it('stores the groups of lines and steps, null without', () => {
		db = migratedDb();
		const grouped = recipeWith(
			'ingredients:\n  - {ingredient: pomodoro, group: Impasto}\n  - {ingredient: pomodoro, group: Crema}',
			'steps:\n  - {group: Impasto, text: Uno}\n  - {group: Crema, text: Due}'
		);
		replaceContent(db, validContent({ recipes: { pasta: grouped, pizza: recipeWith() } }));
		const groups = (table: string) =>
			rows(`select recipe_id, group_name from ${table} order by recipe_id, position`);
		const expected = [
			{ recipe_id: 'pasta', group_name: 'Impasto' },
			{ recipe_id: 'pasta', group_name: 'Crema' },
			{ recipe_id: 'pizza', group_name: null }
		];
		expect(groups('recipe_ingredient')).toEqual(expected);
		expect(groups('recipe_step')).toEqual(expected);
	});

	it('writes every file with its children in the written order', () => {
		db = migratedDb();
		replaceContent(db, validContent(full));
		expect(rows('select id, position from ingredient_category order by position')).toEqual([
			{ id: 'verdura', position: 0 },
			{ id: 'latticini', position: 1 }
		]);
		expect(rows('select id, position from course order by position')).toEqual([
			{ id: 'primo', position: 0 },
			{ id: 'dolce', position: 1 }
		]);
		expect(rows('select month from ingredient_month')).toEqual([{ month: 6 }, { month: 7 }]);
		expect(rows('select position, country from ingredient_origin order by position')).toEqual([
			{ position: 0, country: 'IT' },
			{ position: 1, country: 'ES' }
		]);
		expect(rows('select allergen from ingredient_allergen').length).toBe(2);
		expect(
			rows("select position, tool_id from recipe_tool where recipe_id = 'pasta' order by position")
		).toEqual([
			{ position: 0, tool_id: 'padella' },
			{ position: 1, tool_id: 'forno' }
		]);
		expect(
			rows(
				"select position, ingredient_id, quantity, unit_id, note from recipe_ingredient where recipe_id = 'pasta' order by position"
			)
		).toEqual([
			{ position: 0, ingredient_id: 'pomodoro', quantity: 0.5, unit_id: 'g', note: null },
			{ position: 1, ingredient_id: 'basilico', quantity: null, unit_id: null, note: 'q.b.' }
		]);
		expect(
			rows("select position, text from recipe_step where recipe_id = 'pasta' order by position")
		).toEqual([
			{ position: 0, text: 'Uno' },
			{ position: 1, text: 'Due' },
			{ position: 2, text: 'Tre' }
		]);
		expect(rows("select cook_minutes, source, photo from recipe where id = 'pizza'")).toEqual([
			{ cook_minutes: null, source: null, photo: null }
		]);
		expect(rows('PRAGMA foreign_key_check')).toEqual([]);
	});

	it('is idempotent', () => {
		db = migratedDb();
		replaceContent(db, validContent(full));
		const first = dump(db);
		replaceContent(db, validContent(full));
		expect(dump(db)).toEqual(first);
	});

	it('removes what is no longer in the files and keeps the rest', () => {
		db = migratedDb();
		replaceContent(db, validContent(full));
		replaceContent(
			db,
			validContent({
				lists: { units: y('- {id: cucchiaio, name: cucchiaio}') },
				ingredients: { pomodoro: full.ingredients.pomodoro },
				recipes: { pizza: full.recipes.pizza }
			})
		);
		expect(rows('select id from recipe')).toEqual([{ id: 'pizza' }]);
		expect(rows('select id from ingredient')).toEqual([{ id: 'pomodoro' }]);
		expect(rows('select id from unit')).toEqual([{ id: 'cucchiaio' }]);
		expect(rows('select count(*) as n from recipe_tool')).toEqual([{ n: 0 }]);
		expect(rows('select count(*) as n from recipe_step')).toEqual([{ n: 1 }]);
		expect(rows('select count(*) as n from ingredient_origin')).toEqual([{ n: 2 }]);
	});

	it('stores the new values of edited files, without leftovers', () => {
		db = migratedDb();
		replaceContent(db, validContent(full));
		replaceContent(
			db,
			validContent({
				...full,
				lists: { units: y('- {id: g, name: grammi}') },
				recipes: { pasta: recipeWith('title: Pasta nuova', 'steps:\n  - Uno\n  - Due') }
			})
		);
		expect(rows("select title from recipe where id = 'pasta'")).toEqual([{ title: 'Pasta nuova' }]);
		expect(rows("select count(*) as n from recipe_step where recipe_id = 'pasta'")).toEqual([
			{ n: 2 }
		]);
		expect(rows("select name from unit where id = 'g'")).toEqual([{ name: 'grammi' }]);
	});

	it('stores the plural of a unit and replaces it on re-import', () => {
		db = migratedDb();
		const withUnits = (units: string) => validContent({ ...full, lists: { units: y(units) } });
		replaceContent(db, withUnits('- {id: s, name: s, plural: ss}\n- {id: g, name: g}'));
		expect(rows('select id, plural from unit order by id')).toEqual([
			{ id: 'g', plural: null },
			{ id: 's', plural: 'ss' }
		]);
		replaceContent(db, withUnits('- {id: s, name: s, plural: sss}\n- {id: g, name: g, plural: gg}'));
		expect(rows('select id, plural from unit order by id')).toEqual([
			{ id: 'g', plural: 'gg' },
			{ id: 's', plural: 'sss' }
		]);
		replaceContent(db, withUnits('- {id: s, name: s}\n- {id: g, name: g}'));
		expect(rows('select plural from unit')).toEqual([{ plural: null }, { plural: null }]);
	});

	it('sets the photo columns', () => {
		db = migratedDb();
		const content = validContent({
			...full,
			photos: { recipes: ['pasta.png'], ingredients: ['pomodoro.webp'] }
		});
		replaceContent(db, content);
		expect(rows('select id, photo from recipe order by id')).toEqual([
			{ id: 'pasta', photo: 'pasta.webp' },
			{ id: 'pizza', photo: null }
		]);
		expect(rows('select id, photo from ingredient order by id')).toEqual([
			{ id: 'basilico', photo: null },
			{ id: 'pomodoro', photo: 'pomodoro.webp' }
		]);
	});

	it('stores the index title as written, or null when there is none', () => {
		db = migratedDb();
		replaceContent(
			db,
			validContent({
				recipes: {
					pasta: recipeWith('title: Pasta aglio e olio', 'index_title: "  aglio e olio  "'),
					zuppa: recipeWith('title: Zuppa di farro')
				}
			})
		);
		expect(rows('select id, index_title from recipe order by id')).toEqual([
			{ id: 'pasta', index_title: 'aglio e olio' },
			{ id: 'zuppa', index_title: null }
		]);
	});

	it('rolls back everything when a write fails, and leaves the migration history alone', () => {
		db = migratedDb();
		replaceContent(db, validContent());
		const before = dump(db);
		const history = migrations();
		db.$client.exec(
			"create trigger boom before insert on recipe_step begin select raise(abort, 'boom'); end"
		);
		expect(() => replaceContent(db, validContent(full))).toThrow('boom');
		expect(dump(db)).toEqual(before);
		expect(migrations()).toEqual(history);
	});
});
