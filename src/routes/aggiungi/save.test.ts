import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ingredientToYaml } from '../../lib/server/add-content/serialize.ts';
import { importContent } from '../../lib/server/content/import.ts';
import { dump, image, migratedDb, project } from '../../lib/server/content/test-support.ts';
import type { Db } from '../../lib/server/db/index.ts';

const state = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock('../../lib/server/db/index.ts', async (original) => ({
	...(await original<object>()),
	getDb: () => state.db
}));
const { actions, load } = await import('./[kind=addKind]/[step]/+page.server.ts');
const { load: loadEntry } =
	await import('./[kind=addKind]/[step]/[entry=entryNumber]/[field]/+page.server.ts');

const paths = project();
const db = migratedDb();
state.db = db;
afterAll(() => {
	db.$client.close();
	rmSync(paths.root, { recursive: true, force: true });
	rmSync(dirname(db.$client.name), { recursive: true, force: true });
});
beforeEach(() => {
	vi.stubEnv('CONTENT_PATH', paths.contentPath);
	vi.stubEnv('PHOTOS_PATH', paths.photosPath);
	vi.stubEnv('PHOTOS_INBOX_PATH', paths.photosInboxPath);
});
await importContent(db as Db, paths);

const zenzero = { name: 'Zenzero', category: 'verdura', cost: 'low', diet: 'vegan' };
/** Every file under the content folder with its text. */
const files = () =>
	Object.fromEntries(
		readdirSync(paths.contentPath, { recursive: true, encoding: 'utf8' })
			.filter((p) => statSync(join(paths.contentPath, p)).isFile())
			.map((p) => [p, readFileSync(join(paths.contentPath, p), 'utf8')])
	);
/** The photo files, by path under the photos folder. */
const photos = () =>
	existsSync(paths.photosPath)
		? readdirSync(paths.photosPath, { recursive: true, encoding: 'utf8' })
				.filter((p) => p.endsWith('.webp'))
				.sort()
		: [];
const photo = (path: string) => readFileSync(join(paths.photosPath, path));
const upload = (bytes: Buffer | string, name: string) =>
	new File([typeof bytes === 'string' ? bytes : new Uint8Array(bytes)], name);
/** The outcome of the save action: what it returned, or what it threw (redirect, error). */
async function post(kind: string, step: string, draft: string, files: Record<string, File> = {}) {
	const body = new FormData();
	body.set('draft', draft);
	for (const [entry, file] of Object.entries(files)) body.set(entry, file);
	return send(kind, step, new Request('http://localhost/', { method: 'POST', body }));
}
async function send(kind: string, step: string, request: Request) {
	try {
		return await actions.save({ params: { kind, step }, request } as never);
	} catch (thrown) {
		return thrown;
	}
}

describe('ingredient save action', () => {
	it('saves a valid draft and redirects to the new ingredient', async () => {
		expect(await post('ingrediente', 'riepilogo', JSON.stringify(zenzero))).toMatchObject({
			status: 303,
			location: '/ingredienti/zenzero'
		});
		expect(files()['ingredients/zenzero.yaml']).toBe(ingredientToYaml(zenzero as never));
	});

	it('refuses an id that exists, writing nothing', async () => {
		const before = files();
		expect(await post('ingrediente', 'riepilogo', JSON.stringify(zenzero))).toMatchObject({
			status: 422,
			data: {
				errors: [{ field: 'name', message: 'L\'id "zenzero" esiste già: scegli un altro nome.' }]
			}
		});
		expect(files()).toEqual(before);
	});

	it('refuses a draft that is not valid, writing nothing', async () => {
		const before = files();
		for (const draft of [
			{ ...zenzero, name: 'Nuovo', cost: 'free' },
			{ ...zenzero, name: undefined }
		]) {
			const result = await post('ingrediente', 'riepilogo', JSON.stringify(draft));
			expect(result).toMatchObject({ status: 400 });
		}
		expect(await post('ingrediente', 'riepilogo', '{')).toMatchObject({
			status: 400,
			data: { errors: [{ message: 'La bozza inviata non è valida.' }] }
		});
		expect(files()).toEqual(before);
	});

	it('saves the photo of an ingredient alone', async () => {
		const draft = JSON.stringify({ ...zenzero, name: 'Curcuma' });
		const files = { photo: upload(await image('png'), 'a.png') };
		expect(await post('ingrediente', 'riepilogo', draft, files)).toMatchObject({
			status: 303,
			location: '/ingredienti/curcuma'
		});
		expect(photos()).toEqual(['ingredients/curcuma.webp']);
	});

	it('answers 413 when the body cannot be read, writing nothing', async () => {
		const before = [files(), photos(), dump(db)];
		const body = new ReadableStream({ start: (c) => c.error(new Error('too large')) });
		const request = new Request('http://localhost/', {
			method: 'POST',
			headers: { 'Content-Type': 'multipart/form-data; boundary=x' },
			body,
			duplex: 'half'
		} as RequestInit);
		expect(await send('ingrediente', 'riepilogo', request)).toMatchObject({
			status: 413,
			data: {
				errors: [
					{
						message:
							"L'invio non è riuscito: le foto potrebbero pesare troppo (al massimo 100 MB in tutto)."
					}
				]
			}
		});
		expect([files(), photos(), dump(db)]).toEqual(before);
	});

	it('answers 404 in the wrong place, writing nothing', async () => {
		const before = files();
		const draft = JSON.stringify({ ...zenzero, name: 'Altro' });
		for (const [kind, step] of [
			['ricetta', 'title'],
			['piatto', 'riepilogo'],
			['ingrediente', 'name']
		])
			expect(await post(kind, step, draft)).toMatchObject({ status: 404 });
		expect(files()).toEqual(before);
	});

	it('loads known screens only', () => {
		const at = (kind: string, step: string) => {
			try {
				load({ params: { kind, step } } as never);
				return 200;
			} catch (e) {
				return (e as { status: number }).status;
			}
		};
		expect([at('ricetta', 'title'), at('ingrediente', 'riepilogo'), at('ricetta', 'nope')]).toEqual(
			[200, 200, 404]
		);
	});
});

describe('recipe save action', () => {
	const json = (value: unknown) => JSON.stringify(value);
	const peperoncino = { category: 'verdura', cost: 'low', diet: 'vegan' };
	/** A recipe with the database's ingredient `pomodoro`, unit `g`, course `dolce`. */
	const recipe = (changes: Record<string, unknown> = {}) => ({
		title: 'Torta al limone',
		description: 'Buona.',
		servings: 6,
		prep_minutes: 20,
		difficulty: 2,
		course: 'dolce',
		lines_grouped: false,
		steps_grouped: false,
		ingredients: [{ ingredient: 'pomodoro', quantity: 2, unit: 'g' }],
		steps: [{ text: 'Cuoci.' }],
		...changes
	});
	const addedBy = (before: Record<string, string>) =>
		Object.keys(files())
			.filter((p) => !(p in before))
			.sort();

	it('saves a recipe with existing ingredients and redirects to it', async () => {
		const before = files();
		expect(await post('ricetta', 'riepilogo', json(recipe()))).toMatchObject({
			status: 303,
			location: '/ricette/torta-al-limone'
		});
		expect(addedBy(before)).toEqual(['recipes/torta-al-limone.yaml']);
	});

	it('saves the new ingredients with the recipe, new ones first', async () => {
		const before = files();
		const draft = recipe({
			title: 'Pasta piccante',
			ingredients: [
				{ ingredient: 'pomodoro', quantity: 2, unit: 'g' },
				{ ingredient: 'peperoncino' }
			],
			new_ingredients: { peperoncino: 'Peperoncino' },
			ingredient_drafts: { peperoncino }
		});
		expect(await post('ricetta', 'riepilogo', json(draft))).toMatchObject({
			status: 303,
			location: '/ricette/pasta-piccante'
		});
		expect(addedBy(before)).toEqual([
			'ingredients/peperoncino.yaml',
			'recipes/pasta-piccante.yaml'
		]);
		expect(files()['ingredients/peperoncino.yaml']).toBe(
			ingredientToYaml({ name: 'Peperoncino', ...peperoncino } as never)
		);
	});

	it('saves two new ingredients, then a new ingredient that exists by now is not written again', async () => {
		const before = files();
		const basilico = { category: 'verdura', cost: 'low', diet: 'vegan' };
		const two = recipe({
			title: 'Due novità',
			ingredients: [{ ingredient: 'basilico' }, { ingredient: 'origano' }],
			new_ingredients: { basilico: 'Basilico', origano: 'Origano' },
			ingredient_drafts: { basilico, origano: basilico }
		});
		expect(await post('ricetta', 'riepilogo', json(two))).toMatchObject({ status: 303 });
		expect(addedBy(before)).toEqual([
			'ingredients/basilico.yaml',
			'ingredients/origano.yaml',
			'recipes/due-novita.yaml'
		]);
		const again = files();
		const existing = recipe({
			title: 'Pasta veloce',
			ingredients: [
				{ ingredient: 'pomodoro', quantity: 2, unit: 'g' },
				{ ingredient: 'peperoncino' }
			],
			new_ingredients: { peperoncino: 'Peperoncino' }
		});
		expect(await post('ricetta', 'riepilogo', json(existing))).toMatchObject({
			status: 303,
			location: '/ricette/pasta-veloce'
		});
		expect(addedBy(again)).toEqual(['recipes/pasta-veloce.yaml']);
	});

	it('refuses a recipe the import refuses, writing nothing', async () => {
		const before = files();
		const result = await post('ricetta', 'riepilogo', json(recipe({ title: '2 torte' })));
		expect(result).toMatchObject({ status: 422 });
		expect(files()).toEqual(before);
	});

	it('refuses an id that exists, and a draft that is not valid, writing nothing', async () => {
		const before = files();
		expect(await post('ricetta', 'riepilogo', json(recipe()))).toMatchObject({
			status: 422,
			data: {
				errors: [
					{ field: 'title', message: 'L\'id "torta-al-limone" esiste già: scegli un altro nome.' }
				]
			}
		});
		const unit = recipe({ ingredients: [{ ingredient: 'pomodoro', quantity: 2, unit: 'zzz' }] });
		expect(await post('ricetta', 'riepilogo', json(unit))).toMatchObject({ status: 400 });
		expect(await post('ricetta', 'riepilogo', '[]')).toMatchObject({
			status: 400,
			data: { errors: [{ message: 'La bozza inviata non è valida.' }] }
		});
		expect(files()).toEqual(before);
	});

	it('answers 404 in the wrong place', async () => {
		const before = files();
		expect(await post('ricetta', 'title', json(recipe()))).toMatchObject({ status: 404 });
		expect(await post('piatto', 'riepilogo', json(recipe()))).toMatchObject({ status: 404 });
		expect(files()).toEqual(before);
	});

	/** A recipe with a new ingredient. */
	const withNew = (title: string, name: string) => {
		const id = name.toLowerCase();
		return recipe({
			title,
			ingredients: [{ ingredient: 'pomodoro', quantity: 2, unit: 'g' }, { ingredient: id }],
			new_ingredients: { [id]: name },
			ingredient_drafts: { [id]: peperoncino }
		});
	};

	it('saves the photos of a recipe and its new ingredient, unchanged by a second import', async () => {
		const before = photos();
		const jpeg = upload(await image('jpeg', 4000, 3000), 'IMG_1.jpg');
		expect(
			await post('ricetta', 'riepilogo', json(withNew('Con foto', 'Cumino')), {
				photo: jpeg,
				'photo:cumino': jpeg
			})
		).toMatchObject({ status: 303, location: '/ricette/con-foto' });
		const added = ['ingredients/cumino.webp', 'recipes/con-foto.webp'];
		expect(photos()).toEqual([...before, ...added].sort());
		const bytes = added.map(photo);
		for (const b of bytes)
			expect(await sharp(b).metadata()).toMatchObject({ format: 'webp', width: 1200, height: 900 });
		expect(existsSync(paths.photosInboxPath)).toBe(false);
		expect((await importContent(db as Db, paths)).ok).toBe(true);
		expect(added.map(photo)).toEqual(bytes);
	});

	it('saves without a photo when none is sent or the file is not selected', async () => {
		const before = photos();
		for (const [title, sent] of [
			['Senza foto', {}],
			['Senza scelta', { photo: upload('', '') }]
		] as const)
			expect(await post('ricetta', 'riepilogo', json(recipe({ title })), sent)).toMatchObject({
				status: 303
			});
		expect(photos()).toEqual(before);
	});

	it('ignores a photo for an existing ingredient', async () => {
		const before = photos();
		const sent = { 'photo:pomodoro': upload(await image(), 'a.png') };
		expect(
			await post('ricetta', 'riepilogo', json(recipe({ title: 'Foto altrui' })), sent)
		).toMatchObject({ status: 303 });
		expect(photos()).toEqual(before);
	});

	it('refuses unreadable photos with an error each, writing nothing', async () => {
		const before = [files(), photos(), dump(db)];
		const draft = json(withNew('Foto rotte', 'Anice'));
		const text = upload('not a picture', 'a.jpg');
		const end = ": il file non è leggibile. Scegli un'immagine JPEG, PNG o WebP.";
		expect(
			await post('ricetta', 'riepilogo', draft, { photo: text, 'photo:anice': text })
		).toMatchObject({
			status: 422,
			data: {
				errors: [{ message: `Foto della ricetta${end}` }, { message: `Foto di "Anice"${end}` }]
			}
		});
		const gif = await sharp(await image())
			.gif()
			.toBuffer();
		const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>';
		for (const bytes of [gif, svg])
			expect(
				await post('ricetta', 'riepilogo', draft, { photo: upload(bytes, 'a.png') })
			).toMatchObject({
				status: 422,
				data: { errors: [{ message: `Foto della ricetta${end}` }] }
			});
		expect([files(), photos(), dump(db)]).toEqual(before);
	});

	it('gives the summary no data of its own', () => {
		expect(load({ params: { kind: 'ricetta', step: 'riepilogo' } } as never)).toBeUndefined();
	});

	it('serves the entry addresses of a new ingredient, not other fields', () => {
		const at = (step: string, field: string) => {
			try {
				loadEntry({ params: { kind: 'ricetta', step, entry: '1', field } } as never);
				return 200;
			} catch (e) {
				return (e as { status: number }).status;
			}
		};
		expect([
			at('new_ingredients', 'cost'),
			at('new_ingredients', 'name'),
			at('nope', 'cost')
		]).toEqual([200, 404, 404]);
	});
});

describe('one write seam', () => {
	it('has no file access under the routes and the flow modules', () => {
		const root = join(import.meta.dirname, '../..');
		for (const dir of ['routes/aggiungi', 'lib/add-content'])
			for (const p of readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' })) {
				const path = join(root, dir, p);
				if (!statSync(path).isFile() || p.endsWith('.test.ts')) continue;
				expect(readFileSync(path, 'utf8'), p).not.toMatch(/from ['"](node:)?fs['"]/);
			}
	});
});
