import { readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { ingredientToYaml } from '../../lib/server/add-content/serialize.ts';
import { importContent } from '../../lib/server/content/import.ts';
import { migratedDb, project } from '../../lib/server/content/test-support.ts';
import type { Db } from '../../lib/server/db/index.ts';

const state = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock('../../lib/server/db/index.ts', async (original) => ({
	...(await original<object>()),
	getDb: () => state.db
}));
const { actions, load } = await import('./[kind=addKind]/[step]/+page.server.ts');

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
/** The outcome of the save action: what it returned, or what it threw (redirect, error). */
async function post(kind: string, step: string, draft: string) {
	const body = new FormData();
	body.set('draft', draft);
	const request = new Request('http://localhost/', { method: 'POST', body });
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

	it('answers 404 in the wrong place, writing nothing', async () => {
		const before = files();
		const draft = JSON.stringify({ ...zenzero, name: 'Altro' });
		for (const [kind, step] of [
			['ricetta', 'riepilogo'],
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
