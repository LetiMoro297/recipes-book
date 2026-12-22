import { cpSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { tempDir } from '../db/temp-dir.ts';
import { importContent, type ImportResult } from './import.ts';
import {
	dump,
	expectErrors,
	ingredientWith,
	project,
	recipeWith,
	rows,
	testDb
} from './test-support.ts';

const { db } = await testDb();
const loaded = (recipes: number, ingredients: number) => ({
	ok: true,
	alreadyLoaded: false,
	recipes,
	ingredients
});
const already = { ok: true, alreadyLoaded: true };
const failed = (r: ImportResult) => {
	if (r.ok) throw new Error('the import should have failed');
	return r.errors;
};
const isEmpty = async () => Object.values(await dump(db)).every((table) => !table.length);

describe('importContent', () => {
	it('loads valid files and photos, and reports the counts', async () => {
		const dirs = project({
			'content/recipes/torta.yaml': recipeWith('title: Torta'),
			// The import does not decode the photos.
			'photos/recipes/pasta.webp': Buffer.from([0, 255, 128, 10]),
			'photos/ingredients/pomodoro.webp': 'not an image'
		});
		expect(await importContent(db, dirs)).toEqual(loaded(2, 1));
		expect(await rows(db, 'select id, photo from recipe order by id')).toEqual([
			{ id: 'pasta', photo: 'pasta.webp' },
			{ id: 'torta', photo: null }
		]);
		expect(await rows(db, 'select id, photo from ingredient')).toEqual([
			{ id: 'pomodoro', photo: 'pomodoro.webp' }
		]);
		expect(await rows(db, 'select * from recipe_photo')).toEqual([
			{ recipe_id: 'pasta', data: Buffer.from([0, 255, 128, 10]).toString('base64') }
		]);
		expect(await rows(db, 'select * from ingredient_photo')).toEqual([
			{ ingredient_id: 'pomodoro', data: Buffer.from('not an image').toString('base64') }
		]);
	});

	it('writes nothing when a photo is over the limit', async () => {
		const dirs = project({ 'photos/recipes/pasta.webp': Buffer.alloc(400_001) });
		expectErrors(failed(await importContent(db, dirs)), [
			join(dirs.photosPath, 'recipes/pasta.webp'),
			undefined,
			'limit of 400 000 bytes'
		]);
		expect(await isEmpty()).toBe(true);
		writeFileSync(join(dirs.photosPath, 'recipes/pasta.webp'), Buffer.alloc(400_000));
		expect(await importContent(db, dirs)).toEqual(loaded(1, 1));
	});

	it('writes nothing when one file of fifty is invalid', async () => {
		const many = Object.fromEntries(
			Array.from({ length: 50 }, (_, i) => [
				`content/recipes/ricetta-${i}.yaml`,
				recipeWith(`title: R${i}`, ...(i === 7 ? ['course: nope'] : []))
			])
		);
		const dirs = project(many);
		expectErrors(failed(await importContent(db, dirs)), [
			join(dirs.contentPath, 'recipes/ricetta-7.yaml'),
			6,
			'nope'
		]);
		expect(await isEmpty()).toBe(true);
	});

	it('writes nothing when the content is missing', async () => {
		const dirs = project({ 'content/units.yaml': null });
		expectErrors(failed(await importContent(db, dirs)), [
			join(dirs.contentPath, 'units.yaml'),
			undefined,
			'not found'
		]);
		const missing = join(dirs.root, 'nope');
		expectErrors(failed(await importContent(db, { ...dirs, contentPath: missing })), [
			missing,
			undefined,
			'not found'
		]);
		expect(await isEmpty()).toBe(true);
	});

	it('reports every error of every file and photo at once', async () => {
		const dirs = project({
			'content/recipes/pasta.yaml': recipeWith('course: primi'),
			'content/ingredients/pomodoro.yaml': ingredientWith('cost: cheap'),
			'content/recipes/torta.yml': 'a: 1',
			'photos/recipes/carbonara.webp': ''
		});
		expect(failed(await importContent(db, dirs))).toHaveLength(4);
	});

	it('changes nothing once loaded, with files changed, removed and added', async () => {
		const dirs = project({ 'content/recipes/pizza.yaml': recipeWith('title: Pizza') });
		expect(await importContent(db, dirs)).toEqual(loaded(2, 1));
		const before = await dump(db);
		writeFileSync(join(dirs.contentPath, 'recipes/pasta.yaml'), recipeWith('title: Nuova'));
		rmSync(join(dirs.contentPath, 'recipes/pizza.yaml'));
		writeFileSync(join(dirs.contentPath, 'recipes/torta.yaml'), recipeWith('title: Torta'));
		expect(await importContent(db, dirs)).toEqual(already);
		expect(await dump(db)).toEqual(before);
	});

	it('reads no file once loaded: broken or missing ones are no error', async () => {
		const dirs = project();
		await importContent(db, dirs);
		const before = await dump(db);
		const broken = project({ 'content/recipes/pasta.yaml': 'a: [' });
		expect(await importContent(db, broken)).toEqual(already);
		const missing = { ...dirs, contentPath: join(dirs.root, 'nope') };
		expect(await importContent(db, missing)).toEqual(already);
		expect(await dump(db)).toEqual(before);
	});

	it('is loaded as soon as one content table has a row', async () => {
		await rows(db, "insert into tool values ('forno', 'Forno')");
		expect(await importContent(db, project())).toEqual(already);
		expect(await rows(db, 'select id from recipe')).toEqual([]);
	});

	it('loads into a database that holds only users', async () => {
		await rows(
			db,
			"insert into user (google_id, email, name, created_at) values ('g', 'a@b.it', 'A', 1)"
		);
		expect(await importContent(db, project())).toEqual(loaded(1, 1));
		expect(await rows(db, 'select email from user')).toEqual([{ email: 'a@b.it' }]);
	});

	it('holds the content once after two loads at the same time', async () => {
		const dirs = project();
		await Promise.all([importContent(db, dirs), importContent(db, dirs)]);
		const both = await dump(db);
		for (const table of ['recipe', 'ingredient', 'recipe_step', 'recipe_ingredient'])
			expect(both[table], table).toHaveLength(1);
		expect(both.unit).toHaveLength(2);
	});

	it('reports a failing write, writes nothing and succeeds once it is solved', async () => {
		const history = await rows(db, 'select * from __drizzle_migrations');
		await rows(
			db,
			"create trigger boom before insert on recipe_step begin select raise(abort, 'boom'); end"
		);
		const dirs = project();
		try {
			expectErrors(failed(await importContent(db, dirs)), ['database', undefined, 'boom']);
			expect(await isEmpty()).toBe(true);
		} finally {
			await rows(db, 'drop trigger boom');
		}
		expect(await importContent(db, dirs)).toEqual(loaded(1, 1));
		expect(await rows(db, 'select * from __drizzle_migrations')).toEqual(history);
	});
});

describe('the content of the repository', () => {
	const files = (folder: string) =>
		readdirSync(folder)
			.filter((name) => !name.startsWith('.'))
			.sort();
	const ids = (folder: string) => files(folder).map((name) => name.replace(/\.\w+$/, ''));

	it('loads whole: every file has its row and every photo its name and bytes', async () => {
		const result = await importContent(db, {
			contentPath: 'content',
			photosPath: 'content/photos'
		});
		expect(result).toEqual(
			loaded(ids('content/recipes').length, ids('content/ingredients').length)
		);
		for (const [table, kind] of [
			['recipe', 'recipes'],
			['ingredient', 'ingredients']
		]) {
			const stored = await rows(db, `select id, photo from ${table} order by id`);
			expect(stored.map((r) => r.id)).toEqual(ids(`content/${kind}`));
			expect(stored.flatMap((r) => r.photo ?? [])).toEqual(files(`content/photos/${kind}`));
			const photos = await rows(db, `select data from ${table}_photo order by ${table}_id`);
			expect(photos.map((r) => r.data)).toEqual(
				files(`content/photos/${kind}`).map((name) =>
					readFileSync(`content/photos/${kind}/${name}`).toString('base64')
				)
			);
		}
	});

	it('has photos in their final form, which the import does not change', async () => {
		const copy = join(tempDir(), 'photos');
		cpSync('content/photos', copy, { recursive: true });
		const photos = ['recipes', 'ingredients'].flatMap((kind) =>
			files(join(copy, kind)).map((name) => join(copy, kind, name))
		);
		expect(photos.length).toBeGreaterThan(0);
		for (const file of photos) {
			const meta = await sharp(file).metadata();
			expect(meta.format, file).toBe('webp');
			expect(Math.max(meta.width, meta.height), file).toBeLessThanOrEqual(1200);
			expect(statSync(file).size, file).toBeLessThanOrEqual(400_000);
		}
		const state = () => photos.map((f) => [readFileSync(f), statSync(f).mtimeMs]);
		const before = state();
		expect((await importContent(db, { contentPath: 'content', photosPath: copy })).ok).toBe(true);
		expect(state()).toEqual(before);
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
