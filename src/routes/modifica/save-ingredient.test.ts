import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveIngredient } from '../../lib/add-content/lists.ts';
import { readSession } from '../../lib/server/access/session.ts';
import { accessDb, browser, outcome, site } from '../../lib/server/access/test-support.ts';
import { readChoices } from '../../lib/server/add-content/choices.ts';
import { readIngredientToEdit } from '../../lib/server/add-content/stored.ts';
import { getIngredient, getRecipe } from '../../lib/server/catalog.ts';
import {
	countedDb,
	dump,
	ingredientWith,
	recipeWith,
	validContent
} from '../../lib/server/content/test-support.ts';
import { writeContent } from '../../lib/server/content/write.ts';
import type { Db } from '../../lib/server/db/index.ts';
import { findPhoto } from '../../lib/server/photos.ts';
import { actions } from './[kind=addKind]/[id]/[step]/+page.server.ts';

vi.mock('cloudflare:workers', async () => ({
	env: (await import('../../lib/server/access/test-support.ts')).site.env
}));
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => site.db }));

const { db, binding, query, addUser } = await accessDb();
const webp = Buffer.from('RIFFxxxxWEBP');

beforeEach(async () => {
	site.db = db;
	await writeContent(
		db,
		validContent({
			ingredients: {
				aglio: ingredientWith(
					'name: Aglio',
					'description: Bulbo.',
					'months: [6, 7]',
					'origin: [IT, FR]',
					'allergens: [milk, soy]'
				),
				cipolla: ingredientWith('name: Cipolla', 'allergens: [none]'),
				panna: ingredientWith('name: Panna', 'diet: none', 'allergens: [milk]')
			},
			recipes: { pasta: recipeWith('ingredients:\n  - ingredient: panna') },
			photos: { ingredients: [{ name: 'aglio.webp', bytes: webp }] }
		})
	);
	await addUser(1);
	await addUser(2);
});
afterEach(async () => {
	await query('drop trigger if exists refuse');
	vi.restoreAllMocks();
});

type Extra = Record<string, File | string>;
const formOf = (draft: unknown, extra: Extra = {}) => {
	const form = new FormData();
	form.set('draft', typeof draft === 'string' ? draft : JSON.stringify(draft));
	for (const [entry, value] of Object.entries(extra)) form.set(entry, value);
	return form;
};
const send = (body: BodyInit, { id = 'aglio', userId = 1 } = {}) => {
	const user = { id: userId, name: 'Zoe', givenName: null, isOwner: false };
	const locals = { user: { ...user, canAdd: true, canEdit: true } };
	const request = new Request('http://localhost/', { method: 'POST', body });
	const params = { kind: 'ingrediente', id, step: 'riepilogo' };
	return outcome(() => actions.save({ locals, params, request } as never));
};
const draftOf = async (id = 'aglio') => (await readIngredientToEdit(db, id))!.draft;
/** Saves changes of the stored answers of an ingredient, from version 1 unless told otherwise. */
const save = async (changes: object = {}, extra: Extra = {}, to: Parameters<typeof send>[1] = {}) =>
	send(formOf({ ...(await draftOf(to.id)), ...changes }, { version: '1', ...extra }), to);

const refused = (status: number, ...errors: object[]) => ({ status, data: { errors } });
const saved = { status: 303, location: '/ingredienti/aglio' };
const conflict = refused(409, {
	message:
		'Nel frattempo questo ingrediente è stato modificato: le tue modifiche non sono state salvate. Premi «Annulla» per ripartire dalla versione aggiornata.'
});
const exists = (name: string) =>
	refused(400, {
		field: 'name',
		message: `Esiste già un ingrediente di nome "${name}": scegli un altro nome.`
	});

const log = () => query('select action, user_id, detail from activity order by id');
const everything = async () => [await dump(db), await log()];
const row = async (id = 'aglio') => (await query(`select * from ingredient where id = '${id}'`))[0];
const jpeg = (size = 10) => {
	const bytes = new Uint8Array(size);
	bytes.set([0xff, 0xd8, 0xff, 0xe0]);
	return new File([bytes], 'IMG_1.png', { type: 'image/jpeg' });
};

describe('save of an ingredient edit', () => {
	it('changes only the version when nothing is changed, and logs it', async () => {
		const before = [await getIngredient(db, 'aglio'), await findPhoto(db, 'ingredients', 'aglio')];
		expect(await save({}, {}, { userId: 2 })).toMatchObject(saved);
		expect([await getIngredient(db, 'aglio'), await findPhoto(db, 'ingredients', 'aglio')]).toEqual(
			[{ ...before[0], version: 2 }, before[1]]
		);
		expect(await log()).toEqual([{ action: 'edit_ingredient', user_id: 2, detail: 'aglio' }]);
		await save({}, { version: '2' });
		expect((await row()).version).toBe(3);
	});

	it('replaces the answers and removes the blank ones', async () => {
		const changes = {
			name: 'Aglio rosso',
			category: 'latticini',
			cost: 'high',
			diet: 'vegetarian',
			description: ' ',
			months: [],
			origin: ['ES'],
			allergens: ['none']
		};
		expect(await save(changes)).toMatchObject(saved);
		expect(await getIngredient(db, 'aglio')).toMatchObject({
			name: 'Aglio rosso',
			categoryId: 'latticini',
			cost: 'high',
			diet: 'vegetarian',
			description: null,
			months: [],
			origin: ['ES'],
			allergens: [],
			noAllergens: true
		});
	});

	it('shows on the recipes that use it', async () => {
		const lines = () => query('select * from recipe_ingredient');
		const before = await lines();
		const changes = { name: 'Panna di soia', diet: 'vegan', allergens: ['soy'] };
		expect(await save(changes, {}, { id: 'panna' })).toMatchObject({
			location: '/ingredienti/panna'
		});
		const recipe = await getRecipe(db, 'pasta');
		expect(recipe).toMatchObject({ diet: 'vegan', allergens: ['soy'] });
		expect(JSON.stringify(recipe)).toContain('Panna di soia');
		expect(await lines()).toEqual(before);
	});

	it('refuses wrong answers with the errors of adding, writing nothing', async () => {
		const before = await everything();
		expect(await save({ category: 'zzz' })).toMatchObject(refused(400, { field: 'category' }));
		expect(await save({ allergens: ['none', 'milk'] })).toMatchObject(
			refused(400, { field: 'allergens' })
		);
		expect(await save({ allergens: undefined })).toMatchObject(
			refused(400, { field: 'allergens' })
		);
		expect(await send(formOf('{', { version: '1' }))).toMatchObject(
			refused(400, { message: 'La bozza inviata non è valida.' })
		);
		expect(await everything()).toEqual(before);
	});

	it.each([undefined, 'x', '0'])('refuses the version %s', async (version) => {
		const before = await everything();
		const form = formOf(await draftOf(), version === undefined ? {} : { version });
		expect(await send(form)).toMatchObject(
			refused(400, { message: 'La bozza inviata non è valida.' })
		);
		expect(await everything()).toEqual(before);
	});

	it('is 404 for an unknown ingredient, and 413 for a body over the limit', async () => {
		const before = await everything();
		expect(await send(formOf('{'), { id: 'nope' })).toMatchObject({ status: 404 });
		expect(await send(new Uint8Array(10_000_001))).toMatchObject({ status: 413 });
		expect(await everything()).toEqual(before);
	});
});

describe('name and address of an edited ingredient', () => {
	it("refuses another ingredient's name, or one with its id", async () => {
		const before = await everything();
		expect(await save({ name: 'cipolla' })).toMatchObject(exists('cipolla'));
		expect(await save({ name: 'Cìpolla' })).toMatchObject(refused(400, { field: 'name' }));
		expect(await save({ name: '!!!' })).toMatchObject(refused(400, { field: 'name' }));
		expect(await everything()).toEqual(before);
	});

	it('allows its own name in another form, keeping the id', async () => {
		for (const [version, name] of ['AGLIO', 'Aglio rosso', 'Aglio'].entries()) {
			const answer = await save({ name, id: 'altro' }, { version: String(version + 1) });
			expect(answer).toMatchObject(saved);
			expect(await row()).toMatchObject({ name });
		}
		expect(await query('select id from ingredient order by id')).toEqual(
			['aglio', 'cipolla', 'panna'].map((id) => ({ id }))
		);
	});

	it('gives a line typed with the new or the old name the same ingredient', async () => {
		await save({ name: 'Aglio rosso' });
		const choices = await readChoices(db);
		for (const name of ['Aglio rosso', 'Aglio'])
			expect(resolveIngredient(name, choices)).toEqual({ value: 'aglio' });
	});
});

describe('photo of an edited ingredient', () => {
	const photoOf = async (id = 'aglio') => [
		(await row(id)).photo,
		await findPhoto(db, 'ingredients', id)
	];

	it('stays, is added and replaced, is removed', async () => {
		const before = await photoOf();
		expect(await save({ cost: 'high' }, { photo: new File([], '') })).toMatchObject(saved);
		expect(await photoOf()).toEqual(before);
		for (const [id, version] of [
			['aglio', '2'],
			['cipolla', '1']
		]) {
			expect(await save({}, { version, photo: jpeg(20) }, { id })).toMatchObject({ status: 303 });
			expect(await photoOf(id)).toEqual([`${id}.jpg`, await jpeg(20).bytes()]);
		}
		expect(await save({}, { version: '3', photo_removed: '1' })).toMatchObject(saved);
		expect(await photoOf()).toEqual([null, undefined]);
		expect(await query("select * from ingredient_photo where ingredient_id = 'aglio'")).toEqual([]);
	});

	it('is refused when wrong, with nothing changed', async () => {
		const before = await everything();
		for (const photo of [new File(['testo'], 'a.jpg'), jpeg(400_001)])
			expect(await save({ cost: 'high' }, { photo })).toMatchObject(
				refused(400, {
					message: "Foto dell'ingrediente: la foto non è valida. Toglila e sceglila di nuovo."
				})
			);
		expect(await everything()).toEqual(before);
	});
});

describe('all or nothing', () => {
	/** The database where `action` happens right before the write of a save, its third batch. */
	const beforeWrite = (target: Db, action: () => Promise<unknown>) => {
		let batches = 0;
		return new Proxy(target, {
			get(object, key) {
				if (key !== 'batch') return Reflect.get(object, key);
				return async (statements: never) => {
					if (++batches === 3) await action();
					return object.batch(statements);
				};
			}
		});
	};

	it('refuses the second save of the same version', async () => {
		expect(await save({ name: 'Aglio uno' })).toMatchObject(saved);
		const before = await everything();
		expect(await save({ name: 'Aglio due' }, {}, { userId: 2 })).toMatchObject(conflict);
		expect(await everything()).toEqual(before);
	});

	it('refuses a save made between the check and the write, in at most 5 calls', async () => {
		const draft = await draftOf();
		const { db: counted, calls } = countedDb(binding);
		let after: unknown;
		site.db = beforeWrite(counted, async () => {
			site.db = db;
			expect(await save({ name: 'Aglio uno' }, {}, { userId: 2 })).toMatchObject(saved);
			after = await everything();
		});
		await readSession(counted, browser({ session: 'token1' }).cookies);
		const second = formOf({ ...draft, name: 'Aglio due' }, { version: '1', photo_removed: '1' });
		expect(await send(second)).toMatchObject(conflict);
		expect(calls).toHaveBeenCalledTimes(5);
		expect(await everything()).toEqual(after);
	});

	it('saves one of two edits sent together', async () => {
		const draft = await draftOf();
		const results = await Promise.all(
			['Aglio uno', 'Aglio due'].map((name, i) =>
				send(formOf({ ...draft, name }, { version: '1' }), { userId: i + 1 })
			)
		);
		expect(results.map((r) => r.status).sort()).toEqual([303, 409]);
		expect(await log()).toHaveLength(1);
	});

	it('reports a name taken meanwhile', async () => {
		site.db = beforeWrite(db, () =>
			query(
				`insert into ingredient (id, name, category_id, cost, diet)
				values ('scalogno', 'Scalogno', 'verdura', 'low', 'vegan')`
			)
		);
		const before = await row();
		expect(await save({ name: 'Scalogno' })).toMatchObject(exists('Scalogno'));
		expect(await row()).toEqual(before);
		expect(await log()).toEqual([]);
	});

	it('writes nothing when the last statement fails', async () => {
		const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
		await query(
			"create trigger refuse before insert on ingredient_photo begin select raise(abort, 'refused'); end"
		);
		const before = await everything();
		expect(await save({ name: 'Altro' }, { photo: jpeg() })).toMatchObject(
			refused(500, {
				message: 'Il salvataggio non è riuscito: non è stato salvato nulla. Riprova.'
			})
		);
		expect(await everything()).toEqual(before);
		expect(logged).toHaveBeenCalledOnce();
	});
});

describe('new category of an ingredient edit', () => {
	const changes = {
		category: 'spezie',
		new_entries: { categories: { spezie: { name: 'Spezie' } } }
	};
	const categories = () => query('select id from ingredient_category order by position');

	it('writes it, last, and gives it to the ingredient', async () => {
		expect(await save(changes)).toMatchObject(saved);
		expect((await categories()).at(-1)).toEqual({ id: 'spezie' });
		expect(await row()).toMatchObject({ category_id: 'spezie', version: 2 });
	});

	it('writes none for an edit of an older version', async () => {
		const before = await everything();
		expect(await save(changes, { version: '2' })).toMatchObject(conflict);
		expect(await everything()).toEqual(before);
	});
});
