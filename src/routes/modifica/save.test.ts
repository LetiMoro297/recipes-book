import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { indexKey, indexLetter } from '../../lib/index-key.ts';
import { readSession } from '../../lib/server/access/session.ts';
import { accessDb, browser, outcome, site } from '../../lib/server/access/test-support.ts';
import { readRecipeToEdit } from '../../lib/server/add-content/stored.ts';
import { listCards } from '../../lib/server/catalog.ts';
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
			ingredients: { aglio: ingredientWith('name: Aglio') },
			recipes: {
				pasta: recipeWith('ingredients:\n  - ingredient: aglio'),
				torta: recipeWith(
					'title: Torta',
					'index_title: Torta',
					'cook_minutes: 30',
					'source: Nonna',
					'link: https://example.com/',
					'notes: Si conserva.',
					'tools: [padella, forno]',
					'ingredients:\n  - {ingredient: aglio, quantity: 2.5, unit: g, note: tritato, group: Base}\n  - {ingredient: aglio, group: Crema}',
					'steps:\n  - Mescolare\n  - Cuocere'
				)
			},
			photos: { recipes: [{ name: 'torta.webp', bytes: webp }] }
		})
	);
	await query("update recipe set author = 'Anna'");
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
const send = (
	body: BodyInit,
	{ id = 'torta', userId = 1, step = 'riepilogo', kind = 'ricetta' } = {}
) => {
	const user = { id: userId, name: 'Zoe', givenName: null, isOwner: false };
	const locals = { user: { ...user, canAdd: true, canEdit: true } };
	const request = new Request('http://localhost/', { method: 'POST', body });
	return outcome(() => actions.save({ locals, params: { kind, id, step }, request } as never));
};
/** Saves changes of the stored answers of a recipe, from version 1 unless told otherwise. */
const save = async (
	changes: object = {},
	extra: Extra = {},
	to: Parameters<typeof send>[1] = {}
) => {
	const { draft } = (await readRecipeToEdit(db, to.id ?? 'torta'))!;
	return send(formOf({ ...draft, ...changes }, { version: '1', ...extra }), to);
};
const refused = (status: number, ...errors: object[]) => ({ status, data: { errors } });
const saved = { status: 303, location: '/ricette/torta' };
const conflict = refused(409, {
	message:
		'Nel frattempo questa ricetta è stata modificata: le tue modifiche non sono state salvate. Premi «Annulla» per ripartire dalla versione aggiornata.'
});
const invalid = refused(400, { message: 'La bozza inviata non è valida.' });

const log = () => query('select action, user_id, detail from activity order by id');
const everything = async () => [await dump(db), await log()];
const recipeRow = async (id = 'torta') =>
	(await query(`select * from recipe where id = '${id}'`))[0];
const jpeg = (size = 10) => {
	const bytes = new Uint8Array(size);
	bytes.set([0xff, 0xd8, 0xff, 0xe0]);
	return new File([bytes], 'IMG_1.png', { type: 'image/jpeg' });
};
/** The changes that add a line with a new ingredient. */
const withChili = {
	lines_grouped: false,
	ingredients: [{ ingredient: 'aglio' }, { ingredient: 'peperoncino' }],
	new_ingredients: { peperoncino: 'Peperoncino' },
	ingredient_drafts: {
		peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none'] }
	}
};

describe('save of an edit', () => {
	it('changes only the version when nothing is changed', async () => {
		const before = await dump(db);
		expect(await save()).toMatchObject(saved);
		const of = (rows: Record<string, unknown>[]) =>
			rows.map((r) => (r.id === 'torta' ? { ...r, version: 2 } : r));
		const after = await dump(db);
		const byKey = (tables: typeof before) =>
			Object.fromEntries(
				Object.entries(tables).map(([t, rows]) => [t, rows.map((r) => JSON.stringify(r)).sort()])
			);
		expect(byKey(after)).toEqual(byKey({ ...before, recipe: of(before.recipe) }));
	});

	it('replaces the answers, clears the blank ones and logs it', async () => {
		const { draft } = (await readRecipeToEdit(db, 'torta'))!;
		const { notes: _, cook_minutes: __, ...rest } = draft; // eslint-disable-line @typescript-eslint/no-unused-vars
		const edited = {
			...rest,
			...withChili,
			title: 'Torta al limone',
			tools: ['forno'],
			steps: [{ text: 'Cuocere' }, { text: 'Mescolare' }]
		};
		const other = await recipeRow('pasta');
		expect(await send(formOf(edited, { version: '1' }), { userId: 2 })).toMatchObject(saved);
		expect(await recipeRow()).toMatchObject({
			title: 'Torta al limone',
			index_title: 'Torta',
			notes: null,
			cook_minutes: null,
			source: 'Nonna',
			version: 2
		});
		expect(await recipeRow('pasta')).toEqual(other);
		expect((await readRecipeToEdit(db, 'torta'))!.draft).toEqual({
			...rest,
			title: 'Torta al limone',
			tools: ['forno'],
			lines_grouped: false,
			ingredients: withChili.ingredients,
			steps: edited.steps
		});
		expect(await query("select name from ingredient where id = 'peperoncino'")).toEqual([
			{ name: 'Peperoncino' }
		]);
		expect(await log()).toEqual([{ action: 'edit_recipe', user_id: 2, detail: 'torta' }]);
	});

	it('clears every optional answer', async () => {
		const blank = {
			index_title: '',
			cook_minutes: null,
			source: '',
			link: '',
			notes: ' ',
			tools: []
		};
		expect(await save(blank)).toMatchObject(saved);
		expect(await recipeRow()).toMatchObject({
			index_title: null,
			cook_minutes: null,
			source: null,
			link: null,
			notes: null
		});
		expect(await query("select * from recipe_tool where recipe_id = 'torta'")).toEqual([]);
	});

	it('grows the version at every save', async () => {
		expect((await recipeRow()).version).toBe(1);
		await save({ title: 'Torta uno' });
		expect((await recipeRow()).version).toBe(2);
		await save({ title: 'Torta due' }, { version: '2' });
		expect((await recipeRow()).version).toBe(3);
	});

	it('refuses wrong answers with the errors of adding, writing nothing', async () => {
		const before = await everything();
		expect(await save({ course: 'zzz' })).toMatchObject(refused(400, { field: 'course' }));
		expect(await save({ index_title: 'limone' })).toMatchObject(
			refused(400, { field: 'index_title' })
		);
		expect(await send(formOf('{', { version: '1' }))).toMatchObject(invalid);
		const ingredients = [{ ingredient: 'aglio' }, { ingredient: 'aglio' }];
		expect(await save({ ingredients })).toMatchObject(
			refused(
				400,
				...[1, 2].map((number) => ({ field: 'ingredients', entry: { number, field: 'group' } }))
			)
		);
		expect(await everything()).toEqual(before);
	});

	it.each([undefined, 'x', '', '0', '1.5', '-1'])('refuses the version %s', async (version) => {
		const before = await everything();
		const { draft } = (await readRecipeToEdit(db, 'torta'))!;
		expect(await send(formOf(draft, version === undefined ? {} : { version }))).toMatchObject(
			invalid
		);
		expect(await everything()).toEqual(before);
	});

	it('is 404 for an unknown recipe, kind or screen', async () => {
		const form = () => formOf('{');
		for (const to of [{ id: 'nope' }, { kind: 'ingrediente' }, { step: 'title' }])
			expect(await send(form(), to)).toMatchObject({ status: 404 });
	});

	it('answers a body over the limit, or not a form', async () => {
		const before = await everything();
		expect(await send(new Uint8Array(10_000_001))).toMatchObject({ status: 413 });
		expect(await send('testo')).toMatchObject(
			refused(400, { message: "L'invio non è riuscito. Controlla la connessione e riprova." })
		);
		expect(await everything()).toEqual(before);
	});
});

describe('new list entries of an edit', () => {
	const changes = {
		course: 'contorno',
		new_entries: { courses: { contorno: { name: 'Contorno' } } }
	};
	const courses = () => query('select id from course order by position');

	it('writes the new course, last', async () => {
		expect(await save(changes)).toMatchObject(saved);
		expect((await courses()).at(-1)).toEqual({ id: 'contorno' });
		expect(await recipeRow()).toMatchObject({ course_id: 'contorno' });
	});

	it('writes none for an edit of an older version', async () => {
		const before = await everything();
		expect(await save(changes, { version: '2' })).toMatchObject(conflict);
		expect(await everything()).toEqual(before);
	});
});

describe('address and author', () => {
	it('stay with a new title, whatever the request says', async () => {
		expect(
			await save({ title: 'Crostata', index_title: '', id: 'altro', author: 'Zoe' })
		).toMatchObject(saved);
		expect(await recipeRow()).toMatchObject({ title: 'Crostata', author: 'Anna' });
		expect(await query('select id from recipe order by id')).toEqual([
			{ id: 'pasta' },
			{ id: 'torta' }
		]);
		const card = (await listCards(db)).find((c) => c.id === 'torta')!;
		expect(indexLetter(indexKey(card.title, card.indexTitle ?? undefined))).toBe('C');
	});

	it('allow the title of another recipe', async () => {
		const pasta = await recipeRow('pasta');
		expect(await save({ title: 'Pasta', index_title: '' })).toMatchObject(saved);
		expect(await recipeRow()).toMatchObject({ title: 'Pasta' });
		expect(await recipeRow('pasta')).toEqual(pasta);
	});
});

describe('photo of an edit', () => {
	const photoOf = async (id = 'torta') => [
		(await recipeRow(id)).photo,
		await findPhoto(db, 'recipes', id)
	];

	it('stays without a choice', async () => {
		const before = await photoOf();
		expect(await save({ title: 'Torta nuova' }, { photo: new File([], '') })).toMatchObject(saved);
		expect(await photoOf()).toEqual(before);
	});

	it('is added, and replaced', async () => {
		for (const id of ['pasta', 'torta']) {
			const photo = jpeg(20);
			expect(await save({}, { photo }, { id })).toMatchObject({ status: 303 });
			expect(await photoOf(id)).toEqual([`${id}.jpg`, await photo.bytes()]);
		}
	});

	it('is removed, unless a file replaces it', async () => {
		expect(await save({}, { photo_removed: '1' })).toMatchObject(saved);
		expect(await photoOf()).toEqual([null, undefined]);
		expect(await query('select * from recipe_photo')).toEqual([]);
		await save({}, { version: '2', photo_removed: '1', photo: jpeg() });
		expect(await photoOf()).toEqual(['torta.jpg', await jpeg().bytes()]);
	});

	it('is refused when wrong, with nothing changed', async () => {
		const before = await everything();
		for (const photo of [new File(['testo'], 'a.jpg'), jpeg(400_001)])
			expect(await save({ title: 'Torta altra' }, { photo })).toMatchObject(
				refused(400, {
					message: 'Foto della ricetta: la foto non è valida. Toglila e sceglila di nuovo.'
				})
			);
		expect(await everything()).toEqual(before);
	});

	it('is stored for a new ingredient too', async () => {
		await save(withChili, { 'photo:peperoncino': jpeg(30) });
		expect(await findPhoto(db, 'ingredients', 'peperoncino')).toEqual(await jpeg(30).bytes());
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

	it('refuses the second save of the same version, and nothing of it is stored', async () => {
		expect(await save({ title: 'Torta uno' })).toMatchObject(saved);
		const before = await everything();
		expect(await save({ ...withChili, title: 'Torta due' }, {}, { userId: 2 })).toMatchObject(
			conflict
		);
		// The conflict alone, even with wrong answers.
		expect(await save({ course: 'zzz' })).toEqual(await save());
		expect(await everything()).toEqual(before);
		expect(await save({ title: 'Torta due' }, { version: '2' })).toMatchObject(saved);
	});

	it('refuses the save of a recipe saved between the check and the write, in at most 5 calls', async () => {
		const { draft } = (await readRecipeToEdit(db, 'torta'))!;
		const { db: counted, calls } = countedDb(binding);
		let after: unknown;
		site.db = beforeWrite(counted, async () => {
			site.db = db;
			expect(await save({ title: 'Torta uno' }, { photo: jpeg() }, { userId: 2 })).toMatchObject(
				saved
			);
			after = await everything();
		});
		await readSession(counted, browser({ session: 'token1' }).cookies);
		const second = formOf(
			{ ...draft, ...withChili, title: 'Torta due' },
			{ version: '1', photo_removed: '1' }
		);
		expect(await send(second)).toMatchObject(conflict);
		expect(calls).toHaveBeenCalledTimes(5);
		expect(await everything()).toEqual(after);
		expect(await recipeRow()).toMatchObject({ title: 'Torta uno', version: 2 });
		expect(await log()).toEqual([{ action: 'edit_recipe', user_id: 2, detail: 'torta' }]);
	});

	it('saves one of two edits sent together', async () => {
		const { draft } = (await readRecipeToEdit(db, 'torta'))!;
		const results = await Promise.all(
			['Torta uno', 'Torta due'].map((title, i) =>
				send(formOf({ ...draft, title, index_title: '' }, { version: '1' }), { userId: i + 1 })
			)
		);
		expect(results.map((r) => r.status).sort()).toEqual([303, 409]);
		const winner = results.findIndex((r) => r.status === 303);
		expect(await recipeRow()).toMatchObject({
			title: ['Torta uno', 'Torta due'][winner],
			version: 2
		});
		expect(await log()).toMatchObject([{ user_id: winner + 1 }]);
	});

	it('writes nothing when the last statement fails', async () => {
		const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
		await query(
			"create trigger refuse before insert on recipe_photo begin select raise(abort, 'refused'); end"
		);
		const before = await everything();
		expect(
			await save({ ...withChili, title: 'Altra', index_title: '' }, { photo: jpeg() })
		).toMatchObject(
			refused(500, {
				message: 'Il salvataggio non è riuscito: non è stato salvato nulla. Riprova.'
			})
		);
		expect(await everything()).toEqual(before);
		expect(logged).toHaveBeenCalledOnce();
	});

	it('reports a new ingredient added in between, then uses it', async () => {
		site.db = beforeWrite(db, () =>
			query(
				`insert into ingredient (id, name, category_id, cost, diet)
				values ('peperoncino', 'Peperoncino', 'latticini', 'high', 'none')`
			)
		);
		const before = await recipeRow();
		expect(await save(withChili)).toMatchObject(
			refused(400, {
				message:
					'"Peperoncino" è appena stato aggiunto da qualcun altro: salva di nuovo per usarlo.'
			})
		);
		expect(await recipeRow()).toEqual(before);
		expect(await log()).toEqual([]);
		site.db = db;
		expect(await save(withChili)).toMatchObject(saved);
		expect(await query("select cost from ingredient where id = 'peperoncino'")).toEqual([
			{ cost: 'high' }
		]);
	});
});
