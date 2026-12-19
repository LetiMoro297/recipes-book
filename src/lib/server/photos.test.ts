import { mkdirSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ingredientWith, migratedDb, recipeWith, validContent } from './content/test-support.ts';
import { replaceContent } from './content/write.ts';
import type { Db } from './db/index.ts';
import { tempDir } from './db/temp-dir.ts';
import { readPhoto } from './photos.ts';

let db: Db;
let photos: string;
afterEach(() => db.$client.close());

const put = (section: string, name: string, text = name) => {
	mkdirSync(join(photos, section), { recursive: true });
	writeFileSync(join(photos, section, name), text);
};

beforeEach(() => {
	db = migratedDb();
	photos = join(tempDir(), 'photos');
});

/**
 * Loads the content, then stores each photo name as given: the import would store `<id>.webp`, but the route
 * serves every type it knows, so these tests store the names they need.
 */
const load = (recipes: string[], ingredients: string[] = []) => {
	replaceContent(
		db,
		validContent({
			recipes: {
				pasta: recipeWith(),
				torta: recipeWith('title: Torta'),
				aglio: recipeWith('title: Aglio')
			},
			ingredients: { pomodoro: ingredientWith(), aglio: ingredientWith('name: Aglio') }
		})
	);
	for (const [table, names] of [
		['recipe', recipes],
		['ingredient', ingredients]
	] as const) {
		for (const name of names) {
			db.$client.prepare(`update ${table} set photo = ? where id = ?`).run(name, parse(name).name);
		}
	}
};

describe('readPhoto', () => {
	it('reads the photo of a recipe', async () => {
		load(['pasta.jpg']);
		put('recipes', 'pasta.jpg', 'bytes');
		const photo = await readPhoto(db, photos, 'recipes', 'pasta');
		expect(photo?.contentType).toBe('image/jpeg');
		expect(photo?.bytes.toString()).toBe('bytes');
	});

	it('keeps recipes and ingredients of the same id apart', async () => {
		load(['aglio.jpg'], ['aglio.png']);
		put('recipes', 'aglio.jpg', 'recipe');
		put('ingredients', 'aglio.png', 'ingredient');
		expect((await readPhoto(db, photos, 'recipes', 'aglio'))?.bytes.toString()).toBe('recipe');
		const ingredient = await readPhoto(db, photos, 'ingredients', 'aglio');
		expect(ingredient?.bytes.toString()).toBe('ingredient');
		expect(ingredient?.contentType).toBe('image/png');
	});

	it.each([
		['png', 'image/png'],
		['webp', 'image/webp'],
		['jpeg', 'image/jpeg'],
		['jpg', 'image/jpeg'],
		['JPG', 'image/jpeg']
	])('serves .%s as %s', async (ext, type) => {
		load([`pasta.${ext}`]);
		put('recipes', `pasta.${ext}`);
		expect((await readPhoto(db, photos, 'recipes', 'pasta'))?.contentType).toBe(type);
	});

	it('finds nothing for an unknown id, an item without photo or a removed file', async () => {
		load(['pasta.jpg']);
		expect(await readPhoto(db, photos, 'recipes', 'nope')).toBeUndefined();
		put('recipes', 'torta.jpg');
		expect(await readPhoto(db, photos, 'recipes', 'torta')).toBeUndefined();
		expect(await readPhoto(db, photos, 'recipes', 'pasta')).toBeUndefined();
	});

	it('finds nothing for an id that is not an id', async () => {
		load(['pasta.jpg']);
		put('recipes', 'pasta.jpg');
		for (const id of ['..', '../recipes/pasta', 'Pasta', ''])
			expect(await readPhoto(db, photos, 'recipes', id), id).toBeUndefined();
	});

	it('never leaves its folder through a stored name', async () => {
		load(['pasta.jpg']);
		put('recipes', 'pasta.jpg');
		put('ingredients', 'aglio.jpg');
		writeFileSync(join(photos, 'recipes', '..', '..', 'secret.txt'), 'secret');
		for (const name of ['../../secret.txt', '/etc/hosts', 'ingredients/aglio.jpg', '..', '.']) {
			db.$client.prepare('update recipe set photo = ? where id = ?').run(name, 'pasta');
			expect(await readPhoto(db, photos, 'recipes', 'pasta'), name).toBeUndefined();
		}
	});
});
