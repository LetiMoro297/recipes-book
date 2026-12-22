import {
	chmodSync,
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	rmSync,
	statSync,
	utimesSync,
	writeFileSync
} from 'node:fs';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { addNewIngredient, emptyRecipeDraft } from '../../add-content/draft.ts';
import type { IngredientDraft, RecipeDraft } from '../../add-content/draft.ts';
import { importContent } from '../content/import.ts';
import { dump, image, ingredientWith, migratedDb, project } from '../content/test-support.ts';
import { createDb } from '../db/index.ts';
import type { Db } from '../db/index.ts';
import { tempDir } from '../db/temp-dir.ts';
import { checkAddition } from './check.ts';
import type { Addition, CheckResult, NewFile } from './check.ts';
import { readExisting } from './existing.ts';
import { save } from './save.ts';
import type { NewPhoto, SaveResult } from './save.ts';

// The import is passed through, except when a test sets its result for one call.
vi.mock('../content/import.ts', async (importOriginal) => {
	const actual = await importOriginal<typeof import('../content/import.ts')>();
	return { ...actual, importContent: vi.fn(actual.importContent) };
});

// `project()` has the lists (verdura, primo, g, forno...), the ingredient `pomodoro` and the recipe `pasta`.
const recipe = (o: Partial<RecipeDraft> = {}): RecipeDraft => ({
	...emptyRecipeDraft(),
	title: 'Sugo semplice',
	description: 'Veloce.',
	servings: 2,
	prep_minutes: 5,
	difficulty: 1,
	course: 'primo',
	tools: ['forno'],
	ingredients: [{ ingredient: 'pomodoro', quantity: 200, unit: 'g' }],
	steps: [{ text: 'Cuocere.' }],
	...o
});
const ingredient = (name: string): IngredientDraft => ({
	name,
	category: 'verdura',
	cost: 'low',
	diet: 'vegan'
});
/** The recipe `sugo-semplice`, using the new ingredient `peperoncino`, and that ingredient. */
const addition = (): Addition => {
	const r = recipe();
	r.ingredients.push({ ingredient: addNewIngredient(r, 'Peperoncino') });
	return { recipe: r, ingredients: [ingredient('Peperoncino')] };
};

type Fixture = Awaited<ReturnType<typeof fixture>>;
const temp: string[] = [];
const dbs: Db[] = [];
afterEach(() => {
	for (const db of dbs.splice(0)) db.$client.close();
	for (const path of temp.splice(0)) rmSync(path, { recursive: true, force: true });
});

/** A temporary project and a migrated database holding its content; both are removed after the test. */
async function fixture(files: Parameters<typeof project>[0] = {}) {
	const paths = project(files);
	const db = migratedDb();
	temp.push(paths.root, dirname(db.$client.name));
	dbs.push(db);
	expect((await importContent(db, paths)).ok).toBe(true);
	return { ...paths, db };
}

/** Every entry under `root` by relative path: the text of a file, `null` for a folder. */
const tree = (root: string) =>
	Object.fromEntries(
		readdirSync(root, { recursive: true, encoding: 'utf8' }).map((p) => {
			const path = join(root, p);
			return [p, statSync(path).isFile() ? readFileSync(path, 'utf8') : null];
		})
	);

/** The check of an addition on the project; the test fails when it is not ok (pending ingredients are fine). */
function checked(contentPath: string, add: Addition) {
	const result = checkAddition(add, readExisting(contentPath));
	if (!result.ok) throw new Error(JSON.stringify(result));
	return result;
}

describe('refusals before writing', () => {
	it.each<[string, unknown]>([
		['undefined', undefined],
		['a string', 'ok'],
		['a failed check', { ok: false, errors: [], contentErrors: [] }],
		['no files', { ok: true, pending: [], files: [] }]
	])('refuses %s, leaving the content and the database unchanged', async (_, check) => {
		const p = await fixture();
		const before = [tree(p.root), dump(p.db)];
		expect(await save(check as CheckResult, p.db, p)).toEqual({
			ok: false,
			step: 'check',
			message: expect.any(String)
		});
		expect([tree(p.root), dump(p.db)]).toEqual(before);
	});

	it('refuses pending ingredients, naming them', async () => {
		const p = await fixture();
		const check = checked(p.contentPath, { recipe: addition().recipe, ingredients: [] });
		expect(check.pending).toEqual([{ id: 'peperoncino', name: 'Peperoncino' }]);
		const before = [tree(p.root), dump(p.db)];
		expect(await save(check, p.db, p)).toEqual({
			ok: false,
			step: 'check',
			message: expect.stringContaining('peperoncino')
		});
		expect([tree(p.root), dump(p.db)]).toEqual(before);
	});

	it('refuses a file outside its kind folder, or an id that is not one', async () => {
		const p = await fixture();
		const text = 'title: Sugo semplice\n';
		const files: NewFile[] = [
			{
				kind: 'recipe',
				id: 'sugo-semplice',
				path: join(p.contentPath, '..', 'sugo-semplice.yaml'),
				text
			},
			{
				kind: 'recipe',
				id: 'sugo-semplice',
				path: join(p.contentPath, 'ingredients', 'sugo-semplice.yaml'),
				text
			},
			{ kind: 'recipe', id: '../x', path: join(p.contentPath, 'x.yaml'), text }
		];
		const before = [tree(p.root), dump(p.db)];
		for (const file of files) {
			expect(await save({ ok: true, pending: [], files: [file] }, p.db, p)).toEqual({
				ok: false,
				step: 'check',
				message: expect.any(String)
			});
		}
		expect([tree(p.root), dump(p.db)]).toEqual(before);
	});
});

describe('writing', () => {
	it('writes the new ingredient first, then the recipe, with the texts as checked', async () => {
		const p = await fixture();
		const check = checked(p.contentPath, addition());
		expect(await save(check, p.db, p)).toEqual({
			ok: true,
			saved: [
				{
					kind: 'ingredient',
					id: 'peperoncino',
					path: join(p.contentPath, 'ingredients/peperoncino.yaml'),
					photoFolder: join(p.photosInboxPath, 'ingredients')
				},
				{
					kind: 'recipe',
					id: 'sugo-semplice',
					path: join(p.contentPath, 'recipes/sugo-semplice.yaml'),
					photoFolder: join(p.photosInboxPath, 'recipes')
				}
			],
			imported: { recipes: 2, ingredients: 2 }
		});
		for (const file of check.files) expect(readFileSync(file.path, 'utf8')).toBe(file.text);
	});

	it('creates only the files of the result', async () => {
		const p = await fixture();
		const before = tree(p.root);
		expect((await save(checked(p.contentPath, addition()), p.db, p)).ok).toBe(true);
		const after = tree(p.root);
		expect(
			Object.keys(after)
				.filter((k) => !(k in before))
				.sort()
		).toEqual(['content/ingredients/peperoncino.yaml', 'content/recipes/sugo-semplice.yaml']);
		expect(Object.fromEntries(Object.entries(after).filter(([k]) => k in before))).toEqual(before);
	});

	it.each([
		['an ingredient', 'content/ingredients/peperoncino.yaml', 'peperoncino'],
		['the recipe', 'content/recipes/sugo-semplice.yaml', 'sugo-semplice']
	])(
		'refuses when the id of %s appeared after the check, keeping the hand-made file',
		async (_, hand, id) => {
			const p = await fixture();
			const check = checked(p.contentPath, addition());
			writeFileSync(join(p.root, hand), 'name: A mano\n');
			const before = [tree(p.root), dump(p.db)];
			expect(await save(check, p.db, p)).toEqual({
				ok: false,
				step: 'exists',
				message: expect.stringContaining(id)
			});
			expect([tree(p.root), dump(p.db)]).toEqual(before);
		}
	);
});

describe('undo on failure', () => {
	it('removes the first file when the second cannot be written', async () => {
		const p = await fixture();
		const check = checked(p.contentPath, addition());
		// After the check, the recipes folder is replaced by a file.
		rmSync(join(p.contentPath, 'recipes'), { recursive: true });
		writeFileSync(join(p.contentPath, 'recipes'), 'not a folder');
		const before = tree(p.root);
		expect(await save(check, p.db, p)).toEqual({
			ok: false,
			step: 'write',
			message: expect.stringContaining('sugo-semplice')
		});
		expect(tree(p.root)).toEqual(before);
	});

	it('removes the folder the call created', async () => {
		const p = await fixture();
		// Nothing refers to `pomodoro` once the recipes and the ingredients folders are gone, so a new ingredient checks alone.
		rmSync(join(p.contentPath, 'recipes'), { recursive: true });
		rmSync(join(p.contentPath, 'ingredients'), { recursive: true });
		mkdirSync(join(p.photosInboxPath, 'ingredients'), { recursive: true });
		writeFileSync(join(p.photosInboxPath, 'ingredients', 'limone.png'), 'not a picture');
		const check = checked(p.contentPath, { ingredients: [ingredient('Limone')] });
		const before = tree(p.root);
		expect((await save(check, p.db, p)).ok).toBe(false);
		expect(existsSync(join(p.contentPath, 'ingredients'))).toBe(false);
		expect(tree(p.root)).toEqual(before);
	});

	it('names the files that cannot be removed', async () => {
		const p = await fixture();
		const check = checked(p.contentPath, addition());
		const ingredients = join(p.contentPath, 'ingredients');
		// The import fails after the files are written, and the ingredients folder then cannot be changed.
		vi.mocked(importContent).mockImplementationOnce(async () => {
			chmodSync(ingredients, 0o555);
			return { ok: false, errors: [{ path: 'database', message: 'test' }] };
		});
		try {
			expect(await save(check, p.db, p)).toEqual({
				ok: false,
				step: 'import',
				message: expect.stringContaining('peperoncino.yaml'),
				errors: [{ path: 'database', message: 'test' }]
			});
			expect(existsSync(join(p.contentPath, 'recipes/sugo-semplice.yaml'))).toBe(false);
		} finally {
			chmodSync(ingredients, 0o755);
		}
	});
});

describe('import', () => {
	it('shows the new recipe and ingredient in the database', async () => {
		const p = await fixture();
		expect((await save(checked(p.contentPath, addition()), p.db, p)).ok).toBe(true);
		const ids = (table: string) => p.db.$client.prepare(`select id from ${table}`).pluck().all();
		expect(ids('recipe')).toContain('sugo-semplice');
		expect(ids('ingredient')).toContain('peperoncino');
	});

	it('returns the import errors unchanged, and removes the new files, when a hand edit left an invalid file', async () => {
		const p = await fixture();
		const check = checked(p.contentPath, addition());
		writeFileSync(join(p.contentPath, 'ingredients/rotto.yaml'), ingredientWith('cost: nope'));
		const direct = await importContent(p.db, p);
		if (direct.ok) throw new Error('the import must fail');
		const before = [tree(p.root), dump(p.db)];
		expect(await save(check, p.db, p)).toEqual({
			ok: false,
			step: 'import',
			message: expect.any(String),
			errors: direct.errors
		});
		expect([tree(p.root), dump(p.db)]).toEqual(before);
	});

	it('removes the new files when the database is not migrated', async () => {
		const p = project();
		const db = createDb(join(tempDir(), 'test.db'));
		temp.push(p.root, dirname(db.$client.name));
		dbs.push(db);
		const check = checked(p.contentPath, addition());
		const before = tree(p.root);
		expect(await save(check, db, p)).toEqual({
			ok: false,
			step: 'import',
			message: expect.any(String),
			errors: [{ path: 'database', message: expect.any(String) }]
		});
		expect(tree(p.root)).toEqual(before);
	});

	it('removes the new files when a photo in the inbox is broken', async () => {
		const p = await fixture();
		mkdirSync(join(p.photosInboxPath, 'ingredients'), { recursive: true });
		writeFileSync(join(p.photosInboxPath, 'ingredients', 'peperoncino.png'), 'not a picture');
		const check = checked(p.contentPath, addition());
		const before = [tree(p.root), dump(p.db)];
		expect(await save(check, p.db, p)).toEqual({
			ok: false,
			step: 'import',
			message: expect.any(String),
			errors: expect.any(Array)
		});
		expect([tree(p.root), dump(p.db)]).toEqual(before);
	});
});

describe('photos', () => {
	it('returns the photo folders and creates no photo file', async () => {
		const p = await fixture();
		const result = await save(checked(p.contentPath, addition()), p.db, p);
		expect(result).toMatchObject({
			ok: true,
			saved: [
				{ photoFolder: join(p.photosInboxPath, 'ingredients') },
				{ photoFolder: join(p.photosInboxPath, 'recipes') }
			]
		});
		expect(existsSync(p.photosInboxPath)).toBe(false);
		expect(existsSync(p.photosPath)).toBe(false);
	});
});

describe('photos written with the content', () => {
	/** A photo in the final form for each item of `addition()`, with different bytes. */
	const photos = async (): Promise<NewPhoto[]> => [
		{ kind: 'recipe', id: 'sugo-semplice', bytes: await image('webp', 800, 600) },
		{ kind: 'ingredient', id: 'peperoncino', bytes: await image('webp', 400, 300) }
	];

	it('writes the photos with the bytes given, making the folders, and imports them', async () => {
		const p = await fixture();
		const before = Object.keys(tree(p.root));
		const [recipePhoto, ingredientPhoto] = await photos();
		const check = checked(p.contentPath, addition());
		expect((await save(check, p.db, p, [recipePhoto, ingredientPhoto])).ok).toBe(true);
		expect(readFileSync(join(p.photosPath, 'recipes/sugo-semplice.webp'))).toEqual(
			recipePhoto.bytes
		);
		expect(readFileSync(join(p.photosPath, 'ingredients/peperoncino.webp'))).toEqual(
			ingredientPhoto.bytes
		);
		expect(
			Object.keys(tree(p.root))
				.filter((k) => !before.includes(k))
				.sort()
		).toEqual([
			'content/ingredients/peperoncino.yaml',
			'content/recipes/sugo-semplice.yaml',
			'photos',
			'photos/ingredients',
			'photos/ingredients/peperoncino.webp',
			'photos/recipes',
			'photos/recipes/sugo-semplice.webp'
		]);
		const photo = (table: string, id: string) =>
			p.db.$client.prepare(`select photo from ${table} where id = ?`).pluck().get(id);
		expect(photo('recipe', 'sugo-semplice')).toBeTruthy();
		expect(photo('ingredient', 'peperoncino')).toBeTruthy();
	});

	it('refuses a photo of another item, and two of the same, writing nothing', async () => {
		const p = await fixture();
		const check = checked(p.contentPath, addition());
		const [photo] = await photos();
		const before = [tree(p.root), dump(p.db)];
		for (const given of [
			[{ ...photo, kind: 'ingredient' as const, id: 'aglio' }],
			[{ ...photo, kind: 'ingredient' as const }],
			[photo, photo]
		])
			expect(await save(check, p.db, p, given)).toEqual({
				ok: false,
				step: 'check',
				message: expect.any(String)
			});
		expect([tree(p.root), dump(p.db)]).toEqual(before);
	});

	it('keeps a photo file that exists, and leaves no file of the call', async () => {
		const p = await fixture({ 'photos/recipes/other.txt': null });
		writeFileSync(join(p.photosPath, 'recipes/sugo-semplice.webp'), 'already here');
		const before = tree(p.root);
		const check = checked(p.contentPath, addition());
		expect(await save(check, p.db, p, (await photos()).toReversed())).toEqual({
			ok: false,
			step: 'exists',
			message: expect.stringContaining('sugo-semplice')
		});
		expect(tree(p.root)).toEqual(before);
	});

	it('removes the files, the photos and the folders when the import fails', async () => {
		const p = await fixture();
		const check = checked(p.contentPath, addition());
		writeFileSync(join(p.contentPath, 'ingredients/rotto.yaml'), ingredientWith('cost: nope'));
		const before = [tree(p.root), dump(p.db)];
		expect(await save(check, p.db, p, await photos())).toMatchObject({ ok: false, step: 'import' });
		expect([tree(p.root), dump(p.db)]).toEqual(before);
	});

	it('keeps the bytes given when the inbox has an older photo of the item', async () => {
		const p = await fixture();
		const inbox = join(p.photosInboxPath, 'recipes/sugo-semplice.jpg');
		const original = await image('jpeg');
		mkdirSync(dirname(inbox), { recursive: true });
		writeFileSync(inbox, original);
		utimesSync(inbox, new Date(2020, 0), new Date(2020, 0));
		const [photo] = await photos();
		const check = checked(p.contentPath, addition());
		expect((await save(check, p.db, p, [photo])).ok).toBe(true);
		expect(readFileSync(join(p.photosPath, 'recipes/sugo-semplice.webp'))).toEqual(photo.bytes);
		expect(readFileSync(inbox)).toEqual(original);
	});
});

describe('expected failures resolve', () => {
	it.each<[Extract<SaveResult, { ok: false }>['step'], (p: Fixture) => unknown]>([
		['check', () => undefined],
		[
			'exists',
			(p) => {
				const check = checked(p.contentPath, addition());
				writeFileSync(join(p.contentPath, 'ingredients/peperoncino.yaml'), 'name: A mano\n');
				return check;
			}
		],
		[
			'write',
			(p) => {
				const check = checked(p.contentPath, addition());
				rmSync(join(p.contentPath, 'recipes'), { recursive: true });
				writeFileSync(join(p.contentPath, 'recipes'), 'not a folder');
				return check;
			}
		],
		[
			'import',
			(p) => {
				mkdirSync(join(p.photosInboxPath, 'ingredients'), { recursive: true });
				writeFileSync(join(p.photosInboxPath, 'ingredients', 'peperoncino.png'), 'not a picture');
				return checked(p.contentPath, addition());
			}
		]
	])('resolves, never rejects, with step %s', async (step, prepare) => {
		const p = await fixture();
		const check = prepare(p);
		await expect(save(check as CheckResult, p.db, p)).resolves.toMatchObject({ ok: false, step });
	});
});
