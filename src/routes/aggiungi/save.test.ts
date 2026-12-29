import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from 'svelte/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readSession } from '../../lib/server/access/session.ts';
import { accessDb, browser, outcome, site } from '../../lib/server/access/test-support.ts';
import { ingredientToYaml, recipeToYaml } from '../../lib/server/add-content/serialize.ts';
import {
	countedDb,
	dump,
	ingredientWith,
	recipeWith,
	rows,
	testDb,
	validContent
} from '../../lib/server/content/test-support.ts';
import { writeContent } from '../../lib/server/content/write.ts';
import type { Db } from '../../lib/server/db/index.ts';
import { findPhoto } from '../../lib/server/photos.ts';
import { load } from '../ricette/[id]/+page.server.ts';
import Page from '../ricette/[id]/+page.svelte';
import { actions } from './[kind=addKind]/[step]/+page.server.ts';

vi.mock('cloudflare:workers', async () => ({
	env: (await import('../../lib/server/access/test-support.ts')).site.env
}));
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => site.db }));

const { db, binding, query, addUser } = await accessDb();
const { db: otherDb } = await testDb();

const base = {
	ingredients: { aglio: ingredientWith('name: Aglio') },
	recipes: { pasta: recipeWith('ingredients:\n  - ingredient: aglio') }
};
beforeEach(async () => {
	site.db = db;
	await writeContent(db, validContent(base));
	await addUser(1);
	await addUser(2);
});
afterEach(async () => {
	await query('drop trigger if exists refuse');
	vi.restoreAllMocks();
});

const zenzero = {
	name: 'Zenzero',
	category: 'verdura',
	cost: 'low',
	diet: 'vegan',
	allergens: ['none']
};
const torta = {
	title: 'Torta al limone',
	description: 'Buona.',
	servings: 6,
	prep_minutes: 20,
	difficulty: 2,
	course: 'dolce',
	lines_grouped: false,
	steps_grouped: false,
	ingredients: [{ ingredient: 'aglio', quantity: 2, unit: 'g' }, { ingredient: 'peperoncino' }],
	new_ingredients: { peperoncino: 'Peperoncino' },
	ingredient_drafts: {
		peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none'] }
	},
	steps: [{ text: 'Mescola.' }, { text: 'Cuoci.' }]
};

type Photos = Record<string, File | string>;
const formOf = (draft: unknown, photos: Photos = {}) => {
	const form = new FormData();
	form.set('draft', typeof draft === 'string' ? draft : JSON.stringify(draft));
	for (const [entry, photo] of Object.entries(photos)) form.set(entry, photo);
	return form;
};
const send = (kind: string, step: string, request: Request, userId = 1, names = {}) => {
	const user = { id: userId, name: 'Anna Rossi', givenName: null, ...names };
	const locals = { user: { ...user, isOwner: false, canAdd: true } };
	return outcome(() => actions.save({ locals, params: { kind, step }, request } as never));
};
const requestOf = (init: RequestInit) =>
	new Request('http://localhost/', { method: 'POST', ...init });
const save = (kind: string, draft: unknown, photos?: Photos, userId?: number) =>
	send(kind, 'riepilogo', requestOf({ body: formOf(draft, photos) }), userId);
const refused = (status: number, ...errors: object[]) => ({ status, data: { errors } });
const saved = (location: string) => ({ status: 303, location });

const log = () => query('select action, user_id, detail from activity order by id');
const everything = async () => [await dump(db), await log()];

describe('save action', () => {
	it('saves a recipe with its new ingredient, in order, and logs it', async () => {
		expect(await save('ricetta', torta)).toMatchObject(saved('/ricette/torta-al-limone'));
		const of = "where recipe_id = 'torta-al-limone' order by position";
		expect(
			await query(`select ingredient_id, quantity, unit_id from recipe_ingredient ${of}`)
		).toEqual([
			{ ingredient_id: 'aglio', quantity: 2, unit_id: 'g' },
			{ ingredient_id: 'peperoncino', quantity: null, unit_id: null }
		]);
		expect(await query(`select text from recipe_step ${of}`)).toEqual([
			{ text: 'Mescola.' },
			{ text: 'Cuoci.' }
		]);
		expect(await query("select name from ingredient where id = 'peperoncino'")).toEqual([
			{ name: 'Peperoncino' }
		]);
		expect(await log()).toEqual([{ action: 'add_recipe', user_id: 1, detail: 'torta-al-limone' }]);
	});

	it.each([
		[{ givenName: 'Maria Grazia', name: 'Maria Grazia Rossi' }, 'Maria Grazia'],
		[{}, 'Anna'],
		[{ givenName: 'Anna', author: 'Qualcun altro' }, 'Anna'],
		[{ name: 'anna@example.com' }, 'Utente senza nome']
	])('signs the recipe of %j as %s, whatever the draft says', async (names, author) => {
		const request = requestOf({ body: formOf({ ...torta, author: 'Qualcun altro' }) });
		await send('ricetta', 'riepilogo', request, 1, names);
		expect(await query("select author from recipe where id = 'torta-al-limone'")).toEqual([
			{ author }
		]);
	});

	it('saves an ingredient alone, with no log entry', async () => {
		const draft = { ...zenzero, months: [11, 12], origin: ['CN', 'IN'] };
		expect(await save('ingrediente', draft)).toMatchObject(saved('/ingredienti/zenzero'));
		expect(await query('select ingredient_id, month from ingredient_month')).toEqual([
			{ ingredient_id: 'zenzero', month: 11 },
			{ ingredient_id: 'zenzero', month: 12 }
		]);
		expect(await query('select country from ingredient_origin order by position')).toEqual([
			{ country: 'CN' },
			{ country: 'IN' }
		]);
		expect(await query('select id from recipe')).toEqual([{ id: 'pasta' }]);
		expect(await log()).toEqual([]);
	});

	it('saves "Nessuno" as a declaration and the allergens as rows', async () => {
		const described = { category: 'verdura', cost: 'low', diet: 'vegan' };
		const draft = {
			...torta,
			ingredients: [{ ingredient: 'peperoncino' }, { ingredient: 'burro' }],
			new_ingredients: { peperoncino: 'Peperoncino', burro: 'Burro' },
			ingredient_drafts: {
				peperoncino: { ...described, allergens: ['none'] },
				burro: { ...described, allergens: ['milk'] }
			}
		};
		expect(await save('ricetta', draft)).toMatchObject({ status: 303 });
		expect(
			await query(
				"select id, no_allergens, allergen from ingredient left join ingredient_allergen on ingredient_id = id where id in ('burro', 'peperoncino') order by id"
			)
		).toEqual([
			{ id: 'burro', no_allergens: 0, allergen: 'milk' },
			{ id: 'peperoncino', no_allergens: 1, allergen: null }
		]);
	});

	it('refuses an ingredient without allergens, writing nothing', async () => {
		const before = await everything();
		const { allergens: _, ...draft } = zenzero; // eslint-disable-line @typescript-eslint/no-unused-vars
		expect(await save('ingrediente', draft)).toMatchObject(
			refused(400, { field: 'allergens', message: 'Questa risposta è obbligatoria.' })
		);
		expect(await everything()).toEqual(before);
	});

	it('writes the rows of the first load of the same content', async () => {
		const peperoncino = {
			category: 'verdura',
			cost: 'low' as const,
			diet: 'vegan' as const,
			description: ' Piccante. ',
			months: [7, 8],
			origin: ['MX' as const, 'IT' as const],
			allergens: ['milk' as const, 'celery' as const]
		};
		const draft = {
			...torta,
			title: '  Torta al limone ',
			index_title: ' limone ',
			cook_minutes: 0,
			source: ' Nonna ',
			link: ' https://example.com/torta ',
			notes: ' Si conserva: due giorni\nin frigo. ',
			tools: ['padella', 'forno'],
			lines_grouped: true,
			steps_grouped: true,
			ingredients: [
				{ ingredient: 'aglio', quantity: 0.5, unit: 'g', note: ' tritato ', group: ' Base ' },
				{ ingredient: 'peperoncino', group: 'Crema' }
			],
			steps: [
				{ text: ' Mescola. ', group: ' Impasto ' },
				{ text: 'Cuoci.', group: 'Cottura' }
			],
			ingredient_drafts: { peperoncino }
		};
		expect(await save('ricetta', draft)).toMatchObject({ status: 303 });
		const loaded = validContent({
			ingredients: {
				...base.ingredients,
				peperoncino: ingredientToYaml({ ...peperoncino, name: 'Peperoncino' })
			},
			recipes: { ...base.recipes, 'torta-al-limone': recipeToYaml(draft) }
		});
		await writeContent(otherDb, {
			...loaded,
			recipes: loaded.recipes.map((r) => ({ ...r, author: r.id === 'pasta' ? undefined : 'Anna' }))
		});
		// What is added from the site starts at a random series.
		for (const [table, id] of [
			['recipe', 'torta-al-limone'],
			['ingredient', 'peperoncino']
		]) {
			const [{ version }] = await query(`select version from ${table} where id = '${id}'`);
			await rows(otherDb, `update ${table} set version = ${version} where id = '${id}'`);
		}
		expect(await dump(db)).toEqual(await dump(otherDb));
	});

	it('stores no group of a list that is not grouped', async () => {
		const ingredients = [{ ingredient: 'aglio', group: 'Base' }];
		expect(await save('ricetta', { ...torta, ingredients })).toMatchObject({ status: 303 });
		expect(
			await query("select group_name from recipe_ingredient where recipe_id = 'torta-al-limone'")
		).toEqual([{ group_name: null }]);
	});

	it('refuses wrong drafts with their errors, changing nothing', async () => {
		const before = await everything();
		expect(await save('ricetta', { ...torta, title: 'Pasta' })).toMatchObject(
			refused(400, {
				field: 'title',
				message: 'L\'id "pasta" esiste già: scegli un altro nome.'
			})
		);
		expect(await save('ricetta', { ...torta, course: 'zzz' })).toMatchObject(
			refused(400, { field: 'course' })
		);
		expect(await save('ricetta', { ...torta, link: 'javascript:alert(1)' })).toMatchObject(
			refused(400, {
				field: 'link',
				message: 'Scrivi un indirizzo che inizia con https:// o http://.'
			})
		);
		expect(await save('ricetta', '{')).toMatchObject(
			refused(400, { message: 'La bozza inviata non è valida.' })
		);
		expect(await everything()).toEqual(before);
	});

	it('is 404 in an unknown place', async () => {
		const request = requestOf({});
		expect(await send('piatto', 'riepilogo', request)).toMatchObject({ status: 404 });
		expect(await send('ricetta', 'title', request)).toMatchObject({ status: 404 });
	});

	it('answers a body that fails while it is read', async () => {
		const before = await everything();
		const body = new ReadableStream({
			pull: () => {
				throw new Error('broken');
			}
		});
		const headers = { 'Content-Type': 'multipart/form-data; boundary=x' };
		const request = requestOf({ body, headers, duplex: 'half' } as RequestInit);
		expect(await send('ricetta', 'riepilogo', request)).toMatchObject(
			refused(400, {
				message: "L'invio non è riuscito. Controlla la connessione e riprova."
			})
		);
		expect(await everything()).toEqual(before);
	});

	/** A save whose body is a stream of `size` zeros, with no `Content-Length`; `cut` fails after them. */
	const streamed = (size: number, cut = false) => {
		let sent = 0;
		const body = new ReadableStream({
			pull: (controller) => {
				if (sent < size) {
					const chunk = new Uint8Array(Math.min(1_000_000, size - sent));
					sent += chunk.length;
					controller.enqueue(chunk);
				} else if (cut) controller.error(new Error('disconnected'));
				else controller.close();
			}
		});
		const headers = { 'Content-Type': 'multipart/form-data; boundary=x' };
		return requestOf({ body, headers, duplex: 'half' } as RequestInit);
	};

	it.each([
		['over 10 000 000 bytes', 10_000_001, false, 413],
		['cut after the limit', 10_000_001, true, 413],
		['of 10 000 000 bytes, not a form', 10_000_000, false, 400],
		['cut before the limit', 1000, true, 400]
	])('answers a body %s', async (_, size, cut, status) => {
		const before = await everything();
		const request = streamed(size, cut);
		expect(await send('ricetta', 'riepilogo', request)).toMatchObject({ status });
		expect(request.bodyUsed).toBe(true);
		expect(await everything()).toEqual(before);
	});

	it.each([
		['servings', 31, 'da 1 a 30'],
		['servings', 150, 'da 1 a 30'],
		['servings', 1e20, 'da 1 a 30'],
		['prep_minutes', 2881, 'da 0 a 2880'],
		['cook_minutes', 2881, 'da 0 a 2880']
	])('refuses %s: %d, writing nothing', async (field, value, range) => {
		const before = await everything();
		expect(await save('ricetta', { ...torta, [field]: value })).toMatchObject(
			refused(400, { field, message: `Scrivi un numero intero ${range}.` })
		);
		expect(await everything()).toEqual(before);
	});
});

/** The first bytes of a JPEG, then zeros. */
const jpeg = (size = 10) => {
	const bytes = new Uint8Array(size);
	bytes.set([0xff, 0xd8, 0xff, 0xe0]);
	return new File([bytes], 'IMG_1.png', { type: 'image/jpeg' });
};

describe('photos of a save', () => {
	const invalid = (label: string) => ({
		message: `${label}: la foto non è valida. Toglila e sceglila di nuovo.`
	});

	it('stores those of the recipe and of its new ingredient', async () => {
		const [cake, chili] = [jpeg(20), jpeg(30)];
		expect(await save('ricetta', torta, { photo: cake, 'photo:peperoncino': chili })).toMatchObject(
			{ status: 303 }
		);
		expect(await findPhoto(db, 'recipes', 'torta-al-limone')).toEqual(await cake.bytes());
		expect(await findPhoto(db, 'ingredients', 'peperoncino')).toEqual(await chili.bytes());
		expect(await query("select photo from recipe where id = 'torta-al-limone'")).toEqual([
			{ photo: 'torta-al-limone.jpg' }
		]);
	});

	it('stores that of an ingredient alone', async () => {
		await save('ingrediente', zenzero, { photo: jpeg() });
		expect(await findPhoto(db, 'ingredients', 'zenzero')).toEqual(await jpeg().bytes());
	});

	it('saves without a photo when it is missing or empty', async () => {
		expect(await save('ricetta', torta)).toMatchObject({ status: 303 });
		expect(await save('ingrediente', zenzero, { photo: new File([], '') })).toMatchObject({
			status: 303
		});
		expect(await query('select id from recipe where photo is not null')).toEqual([]);
		expect(await query('select id from ingredient where photo is not null')).toEqual([]);
		expect(await query('select * from recipe_photo')).toEqual([]);
		expect(await query('select * from ingredient_photo')).toEqual([]);
	});

	it('ignores those of anything else', async () => {
		await query("insert into ingredient_photo values ('aglio', 'AAAA')");
		expect(
			await save('ricetta', torta, { 'photo:aglio': jpeg(), 'photo:zzz': new File(['x'], 'x') })
		).toMatchObject({ status: 303 });
		expect(await query('select * from ingredient_photo')).toEqual([
			{ ingredient_id: 'aglio', data: 'AAAA' }
		]);
	});

	it('refuses the save when one is not a JPEG', async () => {
		const before = await everything();
		const text = new File(['testo'], 'a.jpg', { type: 'image/jpeg' });
		expect(await save('ricetta', torta, { photo: text })).toMatchObject(
			refused(400, invalid('Foto della ricetta'))
		);
		expect(
			await save('ricetta', { ...torta, title: 'Pasta' }, { 'photo:peperoncino': text })
		).toMatchObject(refused(400, { field: 'title' }, invalid('Foto di "Peperoncino"')));
		expect(await everything()).toEqual(before);
	});

	it('accepts 400 000 bytes and refuses one more', async () => {
		expect(await save('ricetta', torta, { photo: jpeg(400_001) })).toMatchObject(
			refused(400, invalid('Foto della ricetta'))
		);
		expect(await save('ricetta', torta, { photo: jpeg(400_000) })).toMatchObject({ status: 303 });
	});

	it('accepts 20 and refuses 21, not counting the ignored ones', async () => {
		const ids = Array.from({ length: 21 }, (_, i) => `erba-${i}`);
		const draft = {
			...torta,
			ingredients: ids.map((ingredient) => ({ ingredient })),
			new_ingredients: Object.fromEntries(ids.map((id, i) => [id, `Erba ${i}`])),
			ingredient_drafts: Object.fromEntries(
				ids.map((id) => [id, torta.ingredient_drafts.peperoncino])
			)
		};
		const photos = Object.fromEntries(ids.map((id) => [`photo:${id}`, jpeg()]));
		const before = await everything();
		expect(await save('ricetta', draft, photos)).toMatchObject(
			refused(400, { message: 'Troppe foto: al massimo 20 per volta.' })
		);
		expect(await everything()).toEqual(before);
		const { 'photo:erba-0': _, ...twenty } = photos; // eslint-disable-line @typescript-eslint/no-unused-vars
		expect(await save('ricetta', draft, { ...twenty, 'photo:zzz': jpeg() })).toMatchObject({
			status: 303
		});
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

	it('writes nothing when the last statement fails', async () => {
		const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
		await query(
			"create trigger refuse before insert on activity begin select raise(abort, 'refused'); end"
		);
		const before = await everything();
		expect(
			await save('ricetta', torta, { photo: jpeg(), 'photo:peperoncino': jpeg() })
		).toMatchObject(
			refused(500, {
				message: 'Il salvataggio non è riuscito: non è stato salvato nulla. Riprova.'
			})
		);
		expect(await everything()).toEqual(before);
		expect(logged).toHaveBeenCalledOnce();
	});

	it('saves one of two equal recipes sent together', async () => {
		const results = await Promise.all([
			save('ricetta', { ...torta, description: 'Uno.' }, {}, 1),
			save('ricetta', { ...torta, description: 'Due.' }, {}, 2)
		]);
		expect(results.map((r) => r.status).sort()).toEqual([303, 400]);
		const winner = results.findIndex((r) => r.status === 303);
		expect(results[1 - winner]).toMatchObject({
			data: { errors: expect.arrayContaining([expect.objectContaining({ field: 'title' })]) }
		});
		expect(await query("select description from recipe where id = 'torta-al-limone'")).toEqual([
			{ description: ['Uno.', 'Due.'][winner] }
		]);
		expect(await log()).toMatchObject([{ user_id: winner + 1 }]);
	});

	it('reports a recipe added between the check and the write', async () => {
		site.db = beforeWrite(db, () =>
			query(
				`insert into recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
				values ('torta-al-limone', 'Torta al limone', 'Altra.', 1, 1, 1, 'primo')`
			)
		);
		expect(await save('ricetta', torta)).toMatchObject(
			refused(400, {
				field: 'title',
				message: 'L\'id "torta-al-limone" esiste già: scegli un altro nome.'
			})
		);
		expect(await query("select description from recipe where id = 'torta-al-limone'")).toEqual([
			{ description: 'Altra.' }
		]);
		expect(await query("select id from ingredient where id = 'peperoncino'")).toEqual([]);
		expect(await log()).toEqual([]);
	});

	it('reports a new ingredient added in between, then uses it, in at most 5 calls to D1', async () => {
		const { db: counted, calls } = countedDb(binding);
		site.db = beforeWrite(counted, () =>
			query(
				`insert into ingredient (id, name, category_id, cost, diet)
				values ('peperoncino', 'Peperoncino', 'latticini', 'high', 'none')`
			)
		);
		const user = await readSession(counted, browser({ session: 'token1' }).cookies);
		expect(user).toMatchObject({ id: 1, canAdd: true });
		expect(await save('ricetta', torta)).toMatchObject(
			refused(400, {
				message:
					'"Peperoncino" è appena stato aggiunto da qualcun altro: salva di nuovo per usarlo.'
			})
		);
		expect(calls).toHaveBeenCalledTimes(5);
		expect(await query("select id from recipe where id = 'torta-al-limone'")).toEqual([]);

		site.db = db;
		expect(await save('ricetta', torta)).toMatchObject({ status: 303 });
		expect(await query("select cost, diet from ingredient where id = 'peperoncino'")).toEqual([
			{ cost: 'high', diet: 'none' }
		]);
	});
});

it('writes no file and no row in the pages and in the flow: only through the save', () => {
	const sources = ['src/routes', 'src/lib/add-content'].flatMap((folder) =>
		readdirSync(folder, { recursive: true, encoding: 'utf8' })
			.filter((name) => /\.(ts|svelte)$/.test(name) && !name.endsWith('.test.ts'))
			.map((name) => join(folder, name))
	);
	expect(sources.length).toBeGreaterThan(10);
	for (const file of sources) {
		const text = readFileSync(file, 'utf8');
		expect(text, file).not.toMatch(/['"](node:)?fs(\/promises)?['"]/);
		expect(text, file).not.toMatch(
			/\bdb\b.*\.(insert|update|delete)\(|getDb\(\)\s*\.|writeContent|contentStatements/
		);
	}
});

describe('new list entries', () => {
	const added = {
		...torta,
		course: 'contorno',
		tools: ['frusta', 'q-b'],
		ingredients: [{ ingredient: 'peperoncino', quantity: 2, unit: 'mazzetto' }],
		ingredient_drafts: {
			peperoncino: { category: 'spezie', cost: 'low', diet: 'vegan', allergens: ['none'] }
		},
		new_entries: {
			courses: { contorno: { name: 'Contorno' } },
			categories: { spezie: { name: 'Spezie' } },
			units: { mazzetto: { name: 'mazzetto', plural: 'mazzetti' } },
			tools: { frusta: { name: 'Frusta' }, 'q-b': { name: 'Q b' } }
		}
	};
	const names = async (table: string, order = 'id') =>
		(await query(`select name from ${table} order by ${order}`)).map((r) => r.name);

	it('saves them with a recipe, courses and categories last, and a taken id changed', async () => {
		await query("insert into tool (id, name) values ('q-b', 'Q.b.')");
		expect(await save('ricetta', added)).toMatchObject(saved('/ricette/torta-al-limone'));
		expect((await names('course', 'position')).at(-1)).toBe('Contorno');
		expect((await names('ingredient_category', 'position')).at(-1)).toBe('Spezie');
		expect(await query("select plural from unit where id = 'mazzetto'")).toEqual([
			{ plural: 'mazzetti' }
		]);
		expect(await query("select name from tool where id in ('q-b', 'q-b-2') order by id")).toEqual([
			{ name: 'Q.b.' },
			{ name: 'Q b' }
		]);
		expect(await query('select tool_id from recipe_tool order by position')).toEqual([
			{ tool_id: 'frusta' },
			{ tool_id: 'q-b-2' }
		]);
		const data = await load({ params: { id: 'torta-al-limone' } } as never);
		const { body } = render(Page, { props: { data } });
		expect(body).toContain('mazzetti');
		expect(body).toContain('Frusta');
	});

	it('saves the new category of an ingredient, last', async () => {
		const draft = {
			...zenzero,
			category: 'spezie',
			new_entries: { categories: { spezie: { name: 'Spezie' } } }
		};
		expect(await save('ingrediente', draft)).toMatchObject(saved('/ingredienti/zenzero'));
		expect((await names('ingredient_category', 'position')).at(-1)).toBe('Spezie');
	});

	it('uses the entry someone else added in the meantime', async () => {
		await query("insert into course (id, name, position) values ('contorni', 'Contorno', 9)");
		const draft = {
			...torta,
			course: 'contorno',
			new_entries: { courses: { contorno: { name: 'Contorno' } } }
		};
		expect(await save('ricetta', draft)).toMatchObject({ status: 303 });
		expect(await query("select course_id from recipe where id = 'torta-al-limone'")).toEqual([
			{ course_id: 'contorni' }
		]);
		expect((await names('course')).filter((n) => n === 'Contorno')).toHaveLength(1);
	});

	it('writes none when the save is refused or fails', async () => {
		const before = await everything();
		expect(await save('ricetta', { ...added, index_title: 'arancia' })).toMatchObject({
			status: 400
		});
		vi.spyOn(console, 'error').mockImplementation(() => {});
		await query(
			"create trigger refuse before insert on recipe_step begin select raise(abort, 'no'); end"
		);
		expect(await save('ricetta', added)).toMatchObject({ status: 500 });
		expect(await everything()).toEqual(before);
	});
});
