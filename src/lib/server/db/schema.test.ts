import { execFileSync } from 'node:child_process';
import { cpSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { allergens } from '../../content-codes.ts';
import { tempDir } from './temp-dir.ts';

// Only the SQL constraints are tested here: Node's SQLite is enough, and much faster than D1.
let db: DatabaseSync;
beforeEach(() => {
	db = new DatabaseSync(':memory:');
	for (const { sql } of readMigrationFiles({ migrationsFolder: 'drizzle' }))
		for (const statement of sql) db.exec(statement);
});
afterEach(() => db.close());

type Param = string | number | null;
const run = (sql: string, ...params: Param[]) => db.prepare(sql).run(...params);
const all = (sql: string, ...params: Param[]) => db.prepare(sql).all(...params);
const ok = (sql: string, ...params: Param[]) => expect(() => run(sql, ...params)).not.toThrow();
const rejected = (sql: string, ...params: Param[]) => expect(() => run(sql, ...params)).toThrow();
const count = (table: string, where = '1') =>
	(db.prepare(`SELECT count(*) AS n FROM ${table} WHERE ${where}`).get() as { n: number }).n;

// Insert helpers: `over` replaces defaults; a value of `undefined` leaves the column out.
type Row = Record<string, Param | undefined>;
const insert = (table: string, defaults: Row, over: Row = {}) => {
	const row = Object.entries({ ...defaults, ...over }).filter(([, v]) => v !== undefined);
	return [
		`INSERT INTO ${table} (${row.map(([k]) => k).join(', ')}) VALUES (${row.map(() => '?').join(', ')})`,
		...row.map(([, v]) => v as Param)
	] as const;
};
const make = (table: string, defaults: Row) => ({
	ok: (over?: Row) => ok(...insert(table, defaults, over)),
	rejected: (over?: Row) => rejected(...insert(table, defaults, over))
});

const category = make('ingredient_category', { id: 'c2', name: 'Verdure', position: 1 });
const course = make('course', { id: 'co2', name: 'Primo', position: 1 });
const tool = make('tool', { id: 't2', name: 'Forno' });
const unit = make('unit', { id: 'u2', name: 'Grammo' });
const ingredient = make('ingredient', {
	id: 'i2',
	name: 'Uova',
	category_id: 'c1',
	cost: 'low',
	diet: 'vegetarian'
});
const month = make('ingredient_month', { ingredient_id: 'i1', month: 1 });
const origin = make('ingredient_origin', { ingredient_id: 'i1', position: 0, country: 'IT' });
const allergen = make('ingredient_allergen', { ingredient_id: 'i1', allergen: 'milk' });
const recipe = make('recipe', {
	id: 'r2',
	title: 'Torta',
	description: 'Dolce',
	servings: 4,
	prep_minutes: 10,
	difficulty: 2,
	course_id: 'co1'
});
const recipeTool = make('recipe_tool', { recipe_id: 'r1', position: 0, tool_id: 't1' });
const line = make('recipe_ingredient', { recipe_id: 'r1', position: 0, ingredient_id: 'i1' });
const step = make('recipe_step', { recipe_id: 'r1', position: 0, text: 'Mescola' });

// Minimal rows reused by the tests (ids with suffix 1); the helpers above insert "2" ones.
beforeEach(() => {
	run("INSERT INTO ingredient_category VALUES ('c1', 'Latticini', 0)");
	run("INSERT INTO course VALUES ('co1', 'Dolce', 0)");
	run("INSERT INTO unit (id, name) VALUES ('g', 'g')");
	run("INSERT INTO tool VALUES ('t1', 'Padella')");
	run(
		...insert(
			'ingredient',
			{},
			{ id: 'i1', name: 'Latte', category_id: 'c1', cost: 'low', diet: 'vegetarian' }
		)
	);
	run(
		...insert(
			'recipe',
			{},
			{
				id: 'r1',
				title: 'Pane',
				description: 'Pane',
				servings: 2,
				prep_minutes: 5,
				difficulty: 1,
				course_id: 'co1'
			}
		)
	);
});

describe('lists', () => {
	it('accepts an entry', () => {
		category.ok();
		course.ok();
		tool.ok();
		unit.ok();
	});

	it('requires name, and position where it exists', () => {
		category.rejected({ name: undefined });
		category.rejected({ position: undefined });
		course.rejected({ name: undefined });
		course.rejected({ position: undefined });
		tool.rejected({ name: undefined });
		unit.rejected({ name: undefined });
	});

	it('has an optional plural on units', () => {
		unit.ok({ id: 'u3', name: 'Spicchio', plural: 'Spicchi' });
		expect(all("select plural from unit where id in ('u3', 'g') order by id desc")).toEqual([
			{ plural: 'Spicchi' },
			{ plural: null }
		]);
	});

	it('rejects a duplicate id', () => {
		category.rejected({ id: 'c1' });
		course.rejected({ id: 'co1' });
		tool.rejected({ id: 't1' });
		unit.rejected({ id: 'g' });
	});
});

describe('unique names', () => {
	it('ignores case in ingredients and in each list', () => {
		ingredient.ok();
		ingredient.rejected({ id: 'i3', name: 'uova' });
		category.rejected({ name: 'LATTICINI' });
		course.rejected({ name: 'dolce' });
		tool.rejected({ name: 'PADELLA' });
		unit.rejected({ name: 'G' });
	});

	it('allows the same name in different tables', () => {
		tool.ok({ name: 'Grammo' });
		unit.ok({ name: 'Grammo' });
	});

	it('allows the same recipe title', () => {
		recipe.ok({ title: 'Pane' });
	});
});

describe('ingredient', () => {
	it('accepts a minimal row, with null description and photo', () => {
		ingredient.ok();
		expect(all("SELECT description, photo FROM ingredient WHERE id = 'i2'")).toEqual([
			{ description: null, photo: null }
		]);
	});

	it('rejects invalid cost and diet', () => {
		ingredient.rejected({ cost: 'cheap' });
		ingredient.rejected({ diet: 'pescatarian' });
	});

	it('rejects a missing required column', () => {
		for (const col of ['name', 'category_id', 'cost', 'diet'])
			ingredient.rejected({ [col]: undefined });
	});

	it('rejects an unknown category', () => ingredient.rejected({ category_id: 'nope' }));
});

describe('months, origins and allergens', () => {
	it('leaves no_allergens false when not given', () => {
		ingredient.ok();
		expect(all("SELECT no_allergens FROM ingredient WHERE id = 'i2'")).toEqual([
			{ no_allergens: 0 }
		]);
	});

	it('accepts valid months, and an ingredient with none', () => {
		month.ok({ month: 1 });
		month.ok({ month: 12 });
		expect(count('ingredient_month', "ingredient_id = 'i1'")).toBe(2);
		ingredient.ok();
		expect(count('ingredient_month', "ingredient_id = 'i2'")).toBe(0);
	});

	it('rejects invalid and duplicate months', () => {
		for (const m of [0, 13, 1.5, 'x']) month.rejected({ month: m });
		month.ok({ month: 5 });
		month.rejected({ month: 5 });
	});

	it('keeps the origin order', () => {
		origin.ok({ position: 1, country: 'FR' });
		origin.ok({ position: 0, country: 'IT' });
		expect(all('SELECT country FROM ingredient_origin ORDER BY position')).toEqual([
			{ country: 'IT' },
			{ country: 'FR' }
		]);
	});

	it('rejects invalid and duplicate origins', () => {
		for (const country of ['it', 'ITA', 'I']) origin.rejected({ country });
		origin.rejected({ position: -1 });
		origin.ok();
		origin.rejected({ position: 1 });
		origin.rejected({ country: 'FR' });
	});

	it('accepts the 14 allergens and rejects unknown or repeated ones', () => {
		for (const a of allergens) allergen.ok({ allergen: a });
		allergen.rejected({ allergen: 'wheat' });
		allergen.rejected({ allergen: 'milk' });
	});

	it('rejects children of an unknown ingredient', () => {
		month.rejected({ ingredient_id: 'nope' });
		origin.rejected({ ingredient_id: 'nope' });
		allergen.rejected({ ingredient_id: 'nope' });
	});
});

describe('recipe', () => {
	it('accepts a minimal row, with null optional columns', () => {
		recipe.ok();
		expect(
			all(
				"SELECT index_title, cook_minutes, source, notes, photo, link, author FROM recipe WHERE id = 'r2'"
			)
		).toEqual([
			{
				index_title: null,
				cook_minutes: null,
				source: null,
				notes: null,
				photo: null,
				link: null,
				author: 'Letizia'
			}
		]);
	});

	it('stores the index title as written', () => {
		recipe.ok({ index_title: 'aglio e olio' });
		expect(all("SELECT index_title FROM recipe WHERE id = 'r2'")).toEqual([
			{ index_title: 'aglio e olio' }
		]);
	});

	it('accepts boundary values', () => {
		recipe.ok({ servings: 1, prep_minutes: 0, cook_minutes: 0, difficulty: 1 });
		recipe.ok({ id: 'r3', difficulty: 5 });
	});

	it('rejects out-of-range and non-integer values', () => {
		recipe.rejected({ servings: 0 });
		recipe.rejected({ prep_minutes: -1 });
		recipe.rejected({ cook_minutes: -1 });
		recipe.rejected({ difficulty: 0 });
		recipe.rejected({ difficulty: 6 });
		recipe.rejected({ servings: 2.5 });
		recipe.rejected({ difficulty: 2.5 });
		recipe.rejected({ prep_minutes: 'abc' });
		recipe.rejected({ cook_minutes: 'abc' });
	});

	it('rejects a missing required column', () => {
		for (const col of [
			'title',
			'description',
			'servings',
			'prep_minutes',
			'difficulty',
			'course_id'
		])
			recipe.rejected({ [col]: undefined });
	});

	it('rejects an unknown course', () => recipe.rejected({ course_id: 'nope' }));
});

describe('recipe tools, ingredient lines and steps', () => {
	it('accepts the three kinds of line, and a decimal quantity', () => {
		line.ok({ position: 0, quantity: 200, unit_id: 'g' });
		line.ok({ position: 1, quantity: 2 });
		line.ok({ position: 2 });
		line.ok({ position: 3, quantity: 0.5 });
		expect(all('SELECT quantity FROM recipe_ingredient WHERE position = 3')).toEqual([
			{ quantity: 0.5 }
		]);
	});

	it('rejects an invalid quantity, and a unit without quantity', () => {
		for (const quantity of [0, -1, 'abc']) line.rejected({ quantity });
		line.rejected({ unit_id: 'g' });
	});

	it('allows the same ingredient twice in a recipe', () => {
		line.ok({ position: 0 });
		line.ok({ position: 1 });
	});

	it('rejects unknown references', () => {
		line.rejected({ ingredient_id: 'nope' });
		line.rejected({ quantity: 1, unit_id: 'nope' });
		recipeTool.rejected({ tool_id: 'nope' });
	});

	it('keeps the order', () => {
		for (const position of [2, 0, 1]) step.ok({ position, text: `s${position}` });
		expect(all('SELECT text FROM recipe_step ORDER BY position')).toEqual([
			{ text: 's0' },
			{ text: 's1' },
			{ text: 's2' }
		]);
	});

	it('rejects a duplicate or negative position', () => {
		tool.ok();
		for (const [t, over] of [
			[recipeTool, { tool_id: 't2' }],
			[line, {}],
			[step, {}]
		] as const) {
			t.ok();
			t.rejected(over);
			t.rejected({ ...over, position: -1 });
		}
	});

	it('rejects an empty or blank step', () => {
		step.rejected({ text: '' });
		step.rejected({ text: '   ' });
	});

	it('rejects a duplicate tool', () => {
		recipeTool.ok();
		recipeTool.rejected({ position: 1 });
	});

	it('rejects children of an unknown recipe', () => {
		recipeTool.rejected({ recipe_id: 'nope' });
		line.rejected({ recipe_id: 'nope' });
		step.rejected({ recipe_id: 'nope' });
	});

	it('stores a group on a line and a step', () => {
		line.ok({ group_name: 'Impasto' });
		step.ok({ group_name: 'Impasto' });
		expect(
			all('SELECT group_name FROM recipe_ingredient UNION ALL SELECT group_name FROM recipe_step')
		).toEqual([{ group_name: 'Impasto' }, { group_name: 'Impasto' }]);
	});

	it('leaves the group null when not given', () => {
		line.ok();
		step.ok();
		expect(count('recipe_ingredient', 'group_name IS NULL')).toBe(1);
		expect(count('recipe_step', 'group_name IS NULL')).toBe(1);
	});

	it('rejects an empty or blank group', () => {
		for (const group_name of ['', '   ']) {
			line.rejected({ group_name });
			step.rejected({ group_name });
		}
	});

	it('allows grouped and ungrouped steps in one recipe', () => {
		step.ok({ position: 0, group_name: 'Cottura' });
		step.ok({ position: 1 });
	});

	it('allows a recipe without tools, lines or steps', () => {
		recipe.ok();
		expect(count('recipe_step', "recipe_id = 'r2'")).toBe(0);
	});
});

describe('deletion', () => {
	const fill = () => {
		recipeTool.ok();
		line.ok({ quantity: 1, unit_id: 'g' });
		step.ok();
		month.ok();
		origin.ok();
		allergen.ok();
	};

	it('deletes a recipe with its rows and keeps what it used', () => {
		fill();
		recipe.ok();
		run("INSERT INTO recipe_step (recipe_id, position, text) VALUES ('r2', 0, 'altro')");
		run("DELETE FROM recipe WHERE id = 'r1'");
		for (const t of ['recipe_tool', 'recipe_ingredient']) expect(count(t)).toBe(0);
		expect(count('recipe_step')).toBe(1);
		for (const t of ['ingredient', 'unit', 'tool', 'course']) expect(count(t)).toBe(1);
	});

	it('deletes an ingredient with its months, origins and allergens', () => {
		fill();
		run('DELETE FROM recipe');
		run("DELETE FROM ingredient WHERE id = 'i1'");
		for (const t of ['ingredient_month', 'ingredient_origin', 'ingredient_allergen'])
			expect(count(t)).toBe(0);
	});

	it('rejects deleting an ingredient in use, and keeps everything', () => {
		fill();
		rejected("DELETE FROM ingredient WHERE id = 'i1'");
		expect(count('ingredient')).toBe(1);
		expect(count('recipe_ingredient')).toBe(1);
		for (const t of ['ingredient_month', 'ingredient_origin', 'ingredient_allergen'])
			expect(count(t)).toBe(1);
	});

	it('rejects deleting a list entry in use, and allows one not in use', () => {
		fill();
		for (const [table, id] of [
			['unit', 'g'],
			['tool', 't1'],
			['course', 'co1'],
			['ingredient_category', 'c1']
		])
			rejected(`DELETE FROM ${table} WHERE id = ?`, id);
		for (const [make, table, id] of [
			[unit, 'unit', 'u2'],
			[tool, 'tool', 't2'],
			[course, 'course', 'co2'],
			[category, 'ingredient_category', 'c2']
		] as const) {
			make.ok();
			ok(`DELETE FROM ${table} WHERE id = ?`, id);
		}
	});

	it('deletes in two steps', () => {
		line.ok();
		run("DELETE FROM recipe WHERE id = 'r1'");
		ok("DELETE FROM ingredient WHERE id = 'i1'");
	});
});

describe('users, sessions and invites', () => {
	const user = make('user', { id: 1, google_id: 'g1', email: 'a@b.it', name: 'A', created_at: 1 });
	const session = make('session', { token_hash: 'h1', user_id: 1, expires_at: 1 });
	const invite = make('invite', { token_hash: 'h1', recipient: 'Zia', expires_at: 1 });

	it('has unique Google ids and token hashes, not emails', () => {
		user.ok();
		user.rejected({ id: 2 });
		user.ok({ id: 2, google_id: 'g2' });
		session.ok();
		session.rejected();
		invite.ok();
		invite.rejected();
	});

	it('deletes the sessions of a deleted user, and needs a user for a session', () => {
		session.rejected();
		user.ok();
		session.ok();
		run('DELETE FROM user');
		expect(count('session')).toBe(0);
	});
});

describe.each([
	['recipe_photo', 'recipe_id', 'r1', 'recipe'],
	['ingredient_photo', 'ingredient_id', 'i1', 'ingredient']
])('%s', (table, column, id, owner) => {
	const photo = make(table, { [column]: id, data: 'AAAA' });

	it('holds one photo per item', () => {
		photo.ok();
		photo.rejected();
	});

	it('rejects a photo of a missing item, or without bytes', () => {
		photo.rejected({ [column]: 'nope' });
		photo.rejected({ data: undefined });
	});

	it('is deleted with its item', () => {
		photo.ok();
		run(`DELETE FROM ${owner} WHERE id = ?`, id);
		expect(count(table)).toBe(0);
	});
});

describe('migration', () => {
	it('creates the eighteen tables, with no foreign key violation', () => {
		const names = (
			all(
				"SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '%drizzle%' AND name NOT LIKE 'sqlite_%'"
			) as { name: string }[]
		).map((r) => r.name);
		expect(names.sort()).toEqual(
			[
				'activity',
				'course',
				'ingredient',
				'ingredient_allergen',
				'ingredient_category',
				'ingredient_month',
				'ingredient_origin',
				'ingredient_photo',
				'invite',
				'recipe',
				'recipe_ingredient',
				'recipe_photo',
				'recipe_step',
				'recipe_tool',
				'session',
				'tool',
				'unit',
				'user'
			].sort()
		);
		expect(all('PRAGMA foreign_key_check')).toEqual([]);
	});

	it('adds origin and given name to a database in use, keeping its rows', () => {
		const old = new DatabaseSync(':memory:');
		const migrations = readMigrationFiles({ migrationsFolder: 'drizzle' });
		const apply = (from: number, to?: number) => {
			for (const { sql } of migrations.slice(from, to)) for (const s of sql) old.exec(s);
		};
		apply(0, 9);
		old.exec(`
			INSERT INTO course VALUES ('co1', 'Dolce', 0);
			INSERT INTO recipe (id, title, description, servings, prep_minutes, difficulty, course_id, source)
				VALUES ('r1', 'Pane', 'Pane', 2, 5, 1, 'co1', 'Nonna Maria');
			INSERT INTO user (id, google_id, email, name, created_at) VALUES (1, 'g', 'a@b.it', 'Anna', 0);
			INSERT INTO session VALUES ('hash', 1, 0);
		`);
		apply(9);
		expect(old.prepare('SELECT author, source, link FROM recipe').all()).toEqual([
			{ author: 'Letizia', source: 'Nonna Maria', link: null }
		]);
		expect(old.prepare('SELECT given_name FROM user').all()).toEqual([{ given_name: null }]);
		expect(old.prepare('SELECT user_id FROM session').all()).toEqual([{ user_id: 1 }]);
		old.close();
	});

	it('gives version 1 and no deleted mark to the ingredients of a database in use, changing nothing else', () => {
		const old = new DatabaseSync(':memory:');
		old.exec('PRAGMA foreign_keys = ON');
		const migrations = readMigrationFiles({ migrationsFolder: 'drizzle' });
		const apply = (from: number, to?: number) => {
			for (const { sql } of migrations.slice(from, to)) for (const s of sql) old.exec(s);
		};
		apply(0, 12);
		old.exec(`
			INSERT INTO ingredient_category VALUES ('c1', 'Verdura', 0);
			INSERT INTO course VALUES ('co1', 'Dolce', 0);
			INSERT INTO ingredient (id, name, category_id, cost, diet) VALUES ('aglio', 'Aglio', 'c1', 'low', 'vegan');
			INSERT INTO ingredient_month VALUES ('aglio', 6);
			INSERT INTO ingredient_origin VALUES ('aglio', 0, 'IT');
			INSERT INTO ingredient_allergen VALUES ('aglio', 'milk');
			INSERT INTO ingredient_photo VALUES ('aglio', 'AAAA');
			INSERT INTO recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
				VALUES ('r1', 'Pane', 'Pane', 2, 5, 1, 'co1');
			INSERT INTO recipe_ingredient (recipe_id, position, ingredient_id) VALUES ('r1', 0, 'aglio');
		`);
		const tables = [
			'ingredient',
			'ingredient_month',
			'ingredient_origin',
			'ingredient_allergen',
			'ingredient_photo',
			'recipe_ingredient'
		];
		const content = () => tables.map((t) => old.prepare(`SELECT * FROM ${t}`).all());
		const [[aglio], ...others] = content();
		apply(12);
		expect(content()).toEqual([[{ ...(aglio as object), version: 1, deleted: 0 }], ...others]);
		old.close();
	});

	it('agrees with the schema: generate creates no file', () => {
		const dir = join(tempDir(), 'drizzle');
		cpSync('drizzle', dir, { recursive: true });
		const before = readdirSync(dir).sort();
		execFileSync('node_modules/.bin/drizzle-kit', [
			'generate',
			'--dialect=sqlite',
			'--schema=src/lib/server/db/schema.ts',
			`--out=${dir}`
		]);
		expect(readdirSync(dir).sort()).toEqual(before);
	}, 30_000);
});
