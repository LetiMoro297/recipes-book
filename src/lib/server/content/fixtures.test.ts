import { cpSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { tempDir } from '../db/temp-dir.ts';
import { importContent } from './import.ts';
import { rows, testDb } from './test-support.ts';

const { db } = await testDb();
const root = 'tests/fixtures/content';

const files = (folder: string) =>
	readdirSync(folder)
		.filter((name) => !name.startsWith('.'))
		.sort();
const ids = (folder: string) => files(folder).map((name) => name.replace(/\.\w+$/, ''));
const read = (file: string) => parse(readFileSync(`${root}/${file}`, 'utf8'));
const all = (folder: string) =>
	files(`${root}/${folder}`).map((name) => read(`${folder}/${name}`) as Record<string, unknown>);

describe('the synthetic data', () => {
	it('loads whole: every file has its row and every photo its name and bytes', async () => {
		const result = await importContent(db, { contentPath: root, photosPath: `${root}/photos` });
		expect(result).toEqual({
			ok: true,
			alreadyLoaded: false,
			recipes: ids(`${root}/recipes`).length,
			ingredients: ids(`${root}/ingredients`).length
		});
		for (const [table, kind] of [
			['recipe', 'recipes'],
			['ingredient', 'ingredients']
		]) {
			const stored = await rows(db, `select id, photo from ${table} order by id`);
			expect(stored.map((r) => r.id)).toEqual(ids(`${root}/${kind}`));
			expect(stored.flatMap((r) => r.photo ?? [])).toEqual(files(`${root}/photos/${kind}`));
			const photos = await rows(db, `select data from ${table}_photo order by ${table}_id`);
			expect(photos.map((r) => r.data)).toEqual(
				files(`${root}/photos/${kind}`).map((name) =>
					readFileSync(`${root}/photos/${kind}/${name}`).toString('base64')
				)
			);
		}
	});

	it('has photos in their final form, which the import does not change', async () => {
		const copy = join(tempDir(), 'photos');
		cpSync(`${root}/photos`, copy, { recursive: true });
		const photos = ['recipes', 'ingredients'].flatMap((kind) =>
			files(join(copy, kind)).map((name) => join(copy, kind, name))
		);
		expect(photos.length).toBeGreaterThan(0);
		for (const file of photos) {
			expect(file).toMatch(/\.webp$/);
			const meta = await sharp(file).metadata();
			expect(meta.format, file).toBe('webp');
			expect(Math.max(meta.width, meta.height), file).toBeLessThanOrEqual(1200);
			expect(statSync(file).size, file).toBeLessThanOrEqual(400_000);
		}
		const state = () => photos.map((f) => [readFileSync(f), statSync(f).mtimeMs]);
		const before = state();
		expect((await importContent(db, { contentPath: root, photosPath: copy })).ok).toBe(true);
		expect(state()).toEqual(before);
	});

	it('has recipes that cover the features', () => {
		const recipes = all('recipes') as {
			title: string;
			index_title?: string;
			link?: string;
			ingredients: { group?: string }[];
			steps: (string | { group: string })[];
		}[];
		expect(recipes.length).toBeGreaterThanOrEqual(4);
		const letters = new Set(recipes.map((r) => (r.index_title ?? r.title)[0].toUpperCase()));
		expect(letters.size).toBeGreaterThanOrEqual(3);
		expect(
			recipes.some(
				(r) =>
					r.ingredients.some((line) => line.group) && r.steps.some((s) => typeof s !== 'string')
			)
		).toBe(true);
		expect(recipes.some((r) => r.index_title)).toBe(true);
		expect(recipes.some((r) => r.link)).toBe(true);
		expect(recipes.some((r) => r.ingredients.length >= 8)).toBe(true);
		const photos = files(`${root}/photos/recipes`).length;
		expect(photos).toBeGreaterThan(0);
		expect(photos).toBeLessThan(recipes.length);
	});

	it('has ingredients that cover the features', () => {
		const ingredients = all('ingredients');
		expect(new Set(ingredients.map((i) => i.diet))).toEqual(
			new Set(['vegan', 'vegetarian', 'none'])
		);
		expect(new Set(ingredients.map((i) => i.cost))).toEqual(new Set(['low', 'medium', 'high']));
		const optional = ['description', 'months', 'origin', 'allergens'];
		expect(ingredients.some((i) => optional.every((field) => field in i))).toBe(true);
		expect(ingredients.some((i) => !optional.some((field) => field in i))).toBe(true);
		const photos = files(`${root}/photos/ingredients`).length;
		expect(photos).toBeGreaterThan(0);
		expect(photos).toBeLessThan(ingredients.length);
	});

	it('has the list ids the templates use, and unit plurals', () => {
		const list = (name: string) => read(`${name}.yaml`) as { id: string; plural?: string }[];
		expect(list('ingredient-categories').map((e) => e.id)).toContain('verdura');
		expect(list('courses').map((e) => e.id)).toContain('primo');
		const units = list('units');
		expect(units.find((u) => u.id === 'g')).toEqual({ id: 'g', name: 'g' });
		expect(units.some((u) => u.plural)).toBe(true);
	});
});
