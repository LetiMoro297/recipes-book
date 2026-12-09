import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import type { Db } from '../db/index.ts';
import { importContent } from './import.ts';
import {
	dump,
	expectErrors,
	ingredientWith,
	migratedDb,
	project,
	recipeWith
} from './test-support.ts';

let db: Db;
afterEach(() => db.$client.close());

const failed = (r: ReturnType<typeof importContent>) => {
	if (r.ok) throw new Error('the import should have failed');
	return r.errors;
};

describe('importContent', () => {
	it('imports valid files and reports the counts', () => {
		db = migratedDb();
		const result = importContent(db, project());
		expect(result).toEqual({ ok: true, recipes: 1, ingredients: 1 });
		expect(db.$client.prepare('select id from recipe').all()).toEqual([{ id: 'pasta' }]);
	});

	it('sets the photo column from the photo files', () => {
		db = migratedDb();
		importContent(
			db,
			project({ 'photos/recipes/pasta.png': '', 'photos/ingredients/pomodoro.webp': '' })
		);
		expect(db.$client.prepare('select photo from recipe').all()).toEqual([{ photo: 'pasta.png' }]);
		expect(db.$client.prepare('select photo from ingredient').all()).toEqual([
			{ photo: 'pomodoro.webp' }
		]);
	});

	it('leaves the database untouched when one file of fifty is invalid', () => {
		db = migratedDb();
		const many = Object.fromEntries(
			Array.from({ length: 50 }, (_, i) => [
				`content/recipes/ricetta-${i}.yaml`,
				recipeWith(`title: R${i}`)
			])
		);
		const dirs = project(many);
		expect(importContent(db, dirs).ok).toBe(true);
		const before = dump(db);
		writeFileSync(join(dirs.contentPath, 'recipes/ricetta-7.yaml'), recipeWith('course: nope'));
		const errors = failed(importContent(db, dirs));
		expectErrors(errors, [join(dirs.contentPath, 'recipes/ricetta-7.yaml'), 6, 'nope']);
		expect(dump(db)).toEqual(before);
	});

	it('leaves the database untouched when the content is missing', () => {
		db = migratedDb();
		const dirs = project();
		importContent(db, dirs);
		const before = dump(db);
		rmSync(join(dirs.contentPath, 'units.yaml'));
		expectErrors(failed(importContent(db, dirs)), [
			join(dirs.contentPath, 'units.yaml'),
			undefined,
			'not found'
		]);
		const missing = join(dirs.root, 'nope');
		expectErrors(failed(importContent(db, { ...dirs, contentPath: missing })), [
			missing,
			undefined,
			'not found'
		]);
		expect(dump(db)).toEqual(before);
	});

	it('reports every error of every file and photo at once', () => {
		db = migratedDb();
		const dirs = project({
			'content/recipes/pasta.yaml': recipeWith('course: primi'),
			'content/ingredients/pomodoro.yaml': ingredientWith('cost: cheap'),
			'content/recipes/torta.yml': 'a: 1',
			'photos/recipes/carbonara.jpg': ''
		});
		expect(failed(importContent(db, dirs))).toHaveLength(4);
	});

	it('removes rows of removed files, list entries and photos', () => {
		db = migratedDb();
		const dirs = project({
			'content/ingredients/basilico.yaml': ingredientWith('name: Basilico'),
			'content/recipes/pizza.yaml': recipeWith('title: Pizza'),
			'photos/recipes/pizza.jpg': ''
		});
		importContent(db, dirs);
		rmSync(join(dirs.contentPath, 'recipes/pizza.yaml'));
		rmSync(join(dirs.contentPath, 'ingredients/basilico.yaml'));
		rmSync(join(dirs.photosPath, 'recipes/pizza.jpg'));
		writeFileSync(join(dirs.photosPath, 'recipes/pasta.jpg'), '');
		importContent(db, dirs);
		expect(db.$client.prepare('select id, photo from recipe').all()).toEqual([
			{ id: 'pasta', photo: 'pasta.jpg' }
		]);
		expect(db.$client.prepare('select id from ingredient').all()).toEqual([{ id: 'pomodoro' }]);
	});

	it('reports a failing write as an error and changes nothing', () => {
		db = migratedDb();
		const dirs = project();
		importContent(db, dirs);
		const before = dump(db);
		db.$client.exec(
			"create trigger boom before insert on recipe_step begin select raise(abort, 'boom'); end"
		);
		mkdirSync(join(dirs.contentPath, 'recipes'), { recursive: true });
		const errors = failed(importContent(db, dirs));
		expectErrors(errors, ['database', undefined, 'boom']);
		expect(dump(db)).toEqual(before);
	});
});

describe('content/units.yaml', () => {
	it('holds the starter plurals', () => {
		const units = parse(readFileSync('content/units.yaml', 'utf8')) as {
			id: string;
			plural?: string;
		}[];
		expect(Object.fromEntries(units.map((u) => [u.id, u.plural]))).toMatchObject({
			cucchiaio: 'cucchiai',
			cucchiaino: 'cucchiaini',
			tazza: 'tazze',
			bicchiere: 'bicchieri',
			spicchio: 'spicchi',
			pizzico: 'pizzichi',
			fetta: 'fette',
			foglia: 'foglie',
			rametto: 'rametti',
			mazzetto: 'mazzetti',
			noce: 'noci',
			bustina: 'bustine',
			g: undefined,
			kg: undefined,
			ml: undefined,
			l: undefined
		});
	});
});
