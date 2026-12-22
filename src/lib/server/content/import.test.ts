import {
	cpSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	utimesSync,
	writeFileSync
} from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import type { Db } from '../db/index.ts';
import { tempDir } from '../db/temp-dir.ts';
import { importContent, type ImportResult } from './import.ts';
import {
	dump,
	expectErrors,
	heavyImage,
	image,
	ingredientWith,
	migratedDb,
	project,
	recipeWith
} from './test-support.ts';

let db: Db;
afterEach(() => db.$client.close());

const failed = (r: ImportResult) => {
	if (r.ok) throw new Error('the import should have failed');
	return r.errors;
};
const photoOf = (table: 'recipe' | 'ingredient') =>
	db.$client.prepare(`select id, photo from ${table} order by id`).all();

describe('importContent', () => {
	it('imports valid files and reports the counts', async () => {
		db = migratedDb();
		const result = await importContent(db, project());
		expect(result).toEqual({ ok: true, recipes: 1, ingredients: 1 });
		expect(db.$client.prepare('select id from recipe').all()).toEqual([{ id: 'pasta' }]);
	});

	it('sets the photo column to the <id>.webp the photos are shrunk to', async () => {
		db = migratedDb();
		const dirs = project({
			'photos/recipes/pasta.png': await image('png'),
			'photos/ingredients/pomodoro.webp': await image('webp')
		});
		expect(await importContent(db, dirs)).toEqual({ ok: true, recipes: 1, ingredients: 1 });
		expect(photoOf('recipe')).toEqual([{ id: 'pasta', photo: 'pasta.webp' }]);
		expect(photoOf('ingredient')).toEqual([{ id: 'pomodoro', photo: 'pomodoro.webp' }]);
		expect(readdirSync(join(dirs.photosPath, 'recipes'))).toEqual(['pasta.webp']);
	});

	it('leaves the database untouched when one file of fifty is invalid', async () => {
		db = migratedDb();
		const many = Object.fromEntries(
			Array.from({ length: 50 }, (_, i) => [
				`content/recipes/ricetta-${i}.yaml`,
				recipeWith(`title: R${i}`)
			])
		);
		const dirs = project(many);
		expect((await importContent(db, dirs)).ok).toBe(true);
		const before = dump(db);
		writeFileSync(join(dirs.contentPath, 'recipes/ricetta-7.yaml'), recipeWith('course: nope'));
		const errors = failed(await importContent(db, dirs));
		expectErrors(errors, [join(dirs.contentPath, 'recipes/ricetta-7.yaml'), 6, 'nope']);
		expect(dump(db)).toEqual(before);
	});

	it('leaves the database untouched when the content is missing', async () => {
		db = migratedDb();
		const dirs = project();
		await importContent(db, dirs);
		const before = dump(db);
		rmSync(join(dirs.contentPath, 'units.yaml'));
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
		expect(dump(db)).toEqual(before);
	});

	it('reports every error of every file and photo at once', async () => {
		db = migratedDb();
		const dirs = project({
			'content/recipes/pasta.yaml': recipeWith('course: primi'),
			'content/ingredients/pomodoro.yaml': ingredientWith('cost: cheap'),
			'content/recipes/torta.yml': 'a: 1',
			'photos/recipes/carbonara.jpg': ''
		});
		expect(failed(await importContent(db, dirs))).toHaveLength(4);
	});

	it('removes rows of removed files, list entries and photos', async () => {
		db = migratedDb();
		const dirs = project({
			'content/ingredients/basilico.yaml': ingredientWith('name: Basilico'),
			'content/recipes/pizza.yaml': recipeWith('title: Pizza'),
			'photos/recipes/pizza.jpg': await image('jpeg')
		});
		await importContent(db, dirs);
		rmSync(join(dirs.contentPath, 'recipes/pizza.yaml'));
		rmSync(join(dirs.contentPath, 'ingredients/basilico.yaml'));
		rmSync(join(dirs.photosPath, 'recipes/pizza.webp'));
		writeFileSync(join(dirs.photosPath, 'recipes/pasta.jpg'), await image('jpeg'));
		await importContent(db, dirs);
		expect(db.$client.prepare('select id, photo from recipe').all()).toEqual([
			{ id: 'pasta', photo: 'pasta.webp' }
		]);
		expect(db.$client.prepare('select id from ingredient').all()).toEqual([{ id: 'pomodoro' }]);
	});

	it('reports a failing write as an error and changes nothing', async () => {
		db = migratedDb();
		const dirs = project();
		await importContent(db, dirs);
		const before = dump(db);
		db.$client.exec(
			"create trigger boom before insert on recipe_step begin select raise(abort, 'boom'); end"
		);
		mkdirSync(join(dirs.contentPath, 'recipes'), { recursive: true });
		const errors = failed(await importContent(db, dirs));
		expectErrors(errors, ['database', undefined, 'boom']);
		expect(dump(db)).toEqual(before);
	});
});

describe('photo files', () => {
	const lasagne = (photos: Record<string, string | Buffer> = {}) =>
		project({ 'content/recipes/lasagne.yaml': recipeWith('title: Lasagne'), ...photos });

	it('turn a large JPEG into a 1200 px WebP, with the JPEG deleted', async () => {
		db = migratedDb();
		const dirs = lasagne({ 'photos/recipes/lasagne.jpg': await image('jpeg', 4000, 3000) });
		expect(await importContent(db, dirs)).toEqual({ ok: true, recipes: 2, ingredients: 1 });
		expect(existsSync(join(dirs.photosPath, 'recipes/lasagne.jpg'))).toBe(false);
		const webp = await sharp(join(dirs.photosPath, 'recipes/lasagne.webp')).metadata();
		expect([webp.format, webp.width, webp.height]).toEqual(['webp', 1200, 900]);
		expect(photoOf('recipe')).toContainEqual({ id: 'lasagne', photo: 'lasagne.webp' });
	});

	it('turn the extensions JPG, jpeg and WEBP into lower-case <id>.webp', async () => {
		db = migratedDb();
		const dirs = project({
			'content/recipes/a.yaml': recipeWith('title: A'),
			'content/recipes/b.yaml': recipeWith('title: B'),
			'content/recipes/c.yaml': recipeWith('title: C'),
			'photos/recipes/a.JPG': await image('jpeg'),
			'photos/recipes/b.jpeg': await image('jpeg'),
			'photos/recipes/c.WEBP': await image('webp')
		});
		expect((await importContent(db, dirs)).ok).toBe(true);
		expect(readdirSync(join(dirs.photosPath, 'recipes')).sort()).toEqual([
			'a.webp',
			'b.webp',
			'c.webp'
		]);
		expect(photoOf('recipe')).toEqual([
			{ id: 'a', photo: 'a.webp' },
			{ id: 'b', photo: 'b.webp' },
			{ id: 'c', photo: 'c.webp' },
			{ id: 'pasta', photo: null }
		]);
	});

	it('leave a photo that is already shrunk untouched on the next import', async () => {
		db = migratedDb();
		const dirs = lasagne({ 'photos/recipes/lasagne.jpg': await image('jpeg', 4000, 3000) });
		await importContent(db, dirs);
		const file = join(dirs.photosPath, 'recipes/lasagne.webp');
		const { mtimeMs } = statSync(file);
		const bytes = readFileSync(file);
		expect((await importContent(db, dirs)).ok).toBe(true);
		expect(readFileSync(file)).toEqual(bytes);
		expect(statSync(file).mtimeMs).toBe(mtimeMs);
	});

	it('change no photo when an error is elsewhere', async () => {
		db = migratedDb();
		const dirs = lasagne({
			'content/recipes/torta.yaml': recipeWith('course: nope'),
			'photos/recipes/lasagne.jpg': await image('jpeg', 4000, 3000)
		});
		const original = readFileSync(join(dirs.photosPath, 'recipes/lasagne.jpg'));
		expectErrors(failed(await importContent(db, dirs)), [
			join(dirs.contentPath, 'recipes/torta.yaml'),
			6,
			'nope'
		]);
		expect(readFileSync(join(dirs.photosPath, 'recipes/lasagne.jpg'))).toEqual(original);
		expect(existsSync(join(dirs.photosPath, 'recipes/lasagne.webp'))).toBe(false);
	});

	it('report one bad photo and change no photo, the valid JPEG included', async () => {
		db = migratedDb();
		const dirs = lasagne({
			'content/recipes/noise.yaml': recipeWith('title: Noise'),
			'photos/recipes/lasagne.jpg': await image('jpeg', 4000, 3000),
			'photos/recipes/noise.png': await heavyImage()
		});
		const jpeg = readFileSync(join(dirs.photosPath, 'recipes/lasagne.jpg'));
		const png = readFileSync(join(dirs.photosPath, 'recipes/noise.png'));
		expectErrors(failed(await importContent(db, dirs)), [
			join(dirs.photosPath, 'recipes/noise.png'),
			undefined,
			'too heavy: '
		]);
		expect(readFileSync(join(dirs.photosPath, 'recipes/lasagne.jpg'))).toEqual(jpeg);
		expect(readFileSync(join(dirs.photosPath, 'recipes/noise.png'))).toEqual(png);
		expect(existsSync(join(dirs.photosPath, 'recipes/lasagne.webp'))).toBe(false);
	});

	it('report an empty photo as not a readable image and change nothing', async () => {
		db = migratedDb();
		const dirs = project({ 'photos/recipes/pasta.jpg': '' });
		expectErrors(failed(await importContent(db, dirs)), [
			join(dirs.photosPath, 'recipes/pasta.jpg'),
			undefined,
			'not a readable image'
		]);
		expect(readFileSync(join(dirs.photosPath, 'recipes/pasta.jpg'), 'utf8')).toBe('');
	});
});

describe('photo inbox', () => {
	const lasagne = (files: Record<string, string | Buffer> = {}) =>
		project({ 'content/recipes/lasagne.yaml': recipeWith('title: Lasagne'), ...files });
	const past = new Date(Date.now() - 60_000);
	const future = new Date(Date.now() + 60_000);

	it('writes the WebP of an inbox photo and leaves the original as it was', async () => {
		db = migratedDb();
		const dirs = lasagne({ 'inbox/recipes/lasagne.jpg': await image('jpeg', 4000, 3000) });
		const original = join(dirs.photosInboxPath, 'recipes/lasagne.jpg');
		const bytes = readFileSync(original);
		const { mtimeMs } = statSync(original);
		expect(await importContent(db, dirs)).toEqual({ ok: true, recipes: 2, ingredients: 1 });
		const webp = await sharp(join(dirs.photosPath, 'recipes/lasagne.webp')).metadata();
		expect([webp.format, webp.width, webp.height]).toEqual(['webp', 1200, 900]);
		expect(photoOf('recipe')).toContainEqual({ id: 'lasagne', photo: 'lasagne.webp' });
		expect(readFileSync(original)).toEqual(bytes);
		expect(statSync(original).mtimeMs).toBe(mtimeMs);
	});

	it('copies an inbox WebP that is already in the final form', async () => {
		db = migratedDb();
		const webp = await image('webp', 1200, 800);
		const dirs = lasagne({ 'inbox/recipes/lasagne.webp': webp });
		expect((await importContent(db, dirs)).ok).toBe(true);
		expect(readFileSync(join(dirs.photosPath, 'recipes/lasagne.webp'))).toEqual(webp);
	});

	it('changes no file on a second import', async () => {
		db = migratedDb();
		const dirs = lasagne({ 'inbox/recipes/lasagne.jpg': await image('jpeg', 4000, 3000) });
		await importContent(db, dirs);
		const file = join(dirs.photosPath, 'recipes/lasagne.webp');
		const bytes = readFileSync(file);
		const { mtimeMs } = statSync(file);
		expect((await importContent(db, dirs)).ok).toBe(true);
		expect(readFileSync(file)).toEqual(bytes);
		expect(statSync(file).mtimeMs).toBe(mtimeMs);
	});

	it('replaces the WebP when the inbox original is newer', async () => {
		db = migratedDb();
		const dirs = lasagne({ 'inbox/recipes/lasagne.jpg': await image('jpeg', 4000, 3000) });
		await importContent(db, dirs);
		const original = join(dirs.photosInboxPath, 'recipes/lasagne.jpg');
		writeFileSync(original, await image('jpeg', 800, 600));
		utimesSync(original, future, future);
		expect((await importContent(db, dirs)).ok).toBe(true);
		const webp = await sharp(join(dirs.photosPath, 'recipes/lasagne.webp')).metadata();
		expect([webp.width, webp.height]).toEqual([800, 600]);
	});

	it('skips an inbox photo whose WebP is not older, without reading it', async () => {
		db = migratedDb();
		const dirs = lasagne({
			'inbox/recipes/lasagne.png': await heavyImage(),
			'photos/recipes/lasagne.webp': await image('webp')
		});
		utimesSync(join(dirs.photosInboxPath, 'recipes/lasagne.png'), past, past);
		expect(await importContent(db, dirs)).toEqual({ ok: true, recipes: 2, ingredients: 1 });
		expect(photoOf('recipe')).toContainEqual({ id: 'lasagne', photo: 'lasagne.webp' });
	});

	it('writes no photo when an error is elsewhere', async () => {
		db = migratedDb();
		const dirs = lasagne({
			'content/recipes/torta.yaml': recipeWith('course: nope'),
			'inbox/recipes/lasagne.jpg': await image('jpeg', 4000, 3000)
		});
		expectErrors(failed(await importContent(db, dirs)), [
			join(dirs.contentPath, 'recipes/torta.yaml'),
			6,
			'nope'
		]);
		expect(existsSync(join(dirs.photosPath, 'recipes/lasagne.webp'))).toBe(false);
	});

	it('reports every bad inbox photo and writes none', async () => {
		db = migratedDb();
		const dirs = lasagne({
			'content/recipes/noise.yaml': recipeWith('title: Noise'),
			'inbox/recipes/lasagne.jpg': await image('jpeg', 4000, 3000),
			'inbox/recipes/noise.png': await heavyImage()
		});
		expectErrors(failed(await importContent(db, dirs)), [
			join(dirs.photosInboxPath, 'recipes/noise.png'),
			undefined,
			'too heavy: '
		]);
		expect(existsSync(join(dirs.photosPath, 'recipes'))).toBe(false);
	});
});

describe('content/photos', () => {
	it('holds WebP photos within the limits, and a first import changes none', async () => {
		const folder = 'content/photos';
		const files = ['recipes', 'ingredients'].flatMap((kind) =>
			readdirSync(join(folder, kind)).map((name) => join(folder, kind, name))
		);
		expect(files.length).toBeGreaterThan(0);
		for (const file of files) {
			const meta = await sharp(file).metadata();
			expect(file.endsWith('.webp'), file).toBe(true);
			expect(Math.max(meta.width ?? 0, meta.height ?? 0), file).toBeLessThanOrEqual(1200);
			expect(statSync(file).size, file).toBeLessThanOrEqual(400_000);
		}
		// The import runs on a copy, so this test never changes the repository.
		const copy = join(tempDir(), 'photos');
		cpSync(folder, copy, { recursive: true });
		const copied = readdirSync(join(copy, 'recipes')).map((n) => join(copy, 'recipes', n));
		copied.push(...readdirSync(join(copy, 'ingredients')).map((n) => join(copy, 'ingredients', n)));
		const before = copied.map((file) => readFileSync(file));
		db = migratedDb();
		const result = await importContent(db, {
			contentPath: 'content',
			photosPath: copy,
			photosInboxPath: join(tempDir(), 'inbox')
		});
		expect(result.ok).toBe(true);
		expect(copied.map((file) => readFileSync(file))).toEqual(before);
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
