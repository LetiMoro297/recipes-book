import { render } from 'svelte/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { accessDb, event, outcome, site } from '../../lib/server/access/test-support.ts';
import { readChoices } from '../../lib/server/add-content/choices.ts';
import {
	deleteIngredient,
	saveAddition,
	saveIngredientEdit,
	saveRecipeEdit
} from '../../lib/server/add-content/save.ts';
import { readRecipeToEdit } from '../../lib/server/add-content/stored.ts';
import { parseIngredientDraft, parseRecipeDraft } from '../../lib/server/add-content/submit.ts';
import { getRecipe } from '../../lib/server/catalog.ts';
import {
	countedDb,
	dump,
	ingredientWith,
	recipeWith,
	validContent,
	y
} from '../../lib/server/content/test-support.ts';
import { writeContent } from '../../lib/server/content/write.ts';
import type { Db } from '../../lib/server/db/index.ts';

vi.mock('cloudflare:workers', async () => ({
	env: (await import('../../lib/server/access/test-support.ts')).site.env
}));
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => site.db }));
const lists = await import('./+page.server.ts');
const { default: ListsPage } = await import('./+page.svelte');
const one = await import('./[list=entryList]/[id]/+page.server.ts');
const { default: EntryPage } = await import('./[list=entryList]/[id]/+page.svelte');

const { db, binding, query, addUser } = await accessDb();

beforeEach(async () => {
	site.db = db;
	await writeContent(
		db,
		validContent({
			lists: {
				courses: y(
					'- {id: primo, name: Primo}',
					'- {id: secondo, name: Secondo}',
					'- {id: dolce, name: Dolce}',
					'- {id: antipasto, name: Antipasto}'
				),
				categories: y('- {id: verdura, name: Verdura}', '- {id: ortaggi, name: Ortaggi}'),
				units: y(
					'- {id: fetta, name: fetta, plural: fette}',
					'- {id: cucchiaio, name: cucchiaio, plural: cucchiai}',
					'- {id: cucchiaione, name: cucchiaione}',
					'- {id: spicchio, name: spicchio}'
				),
				tools: y(
					'- {id: pentolone, name: Pentolone}',
					'- {id: forno, name: Forno}',
					'- {id: pentola, name: Pentola}',
					'- {id: ciotola, name: Ciotola}'
				)
			},
			ingredients: {
				aglio: ingredientWith('name: Aglio'),
				zucca: ingredientWith('name: Zucca', 'category: ortaggi')
			},
			recipes: {
				pasta: recipeWith(
					'tools: [pentolone, forno, pentola]',
					'ingredients:\n  - {ingredient: aglio, quantity: 1, unit: cucchiaio}\n  - {ingredient: zucca, quantity: 2, unit: cucchiaio}'
				),
				torta: recipeWith(
					'title: Torta',
					'course: dolce',
					'tools: [pentolone]',
					'ingredients:\n  - {ingredient: aglio, quantity: 2, unit: cucchiaione}\n  - {ingredient: zucca, quantity: 1, unit: cucchiaio}\n  - {ingredient: zucca, quantity: 2, unit: spicchio}\n  - {ingredient: aglio, quantity: 2, unit: fetta}'
				)
			}
		})
	);
	await addUser(1);
	await addUser(2);
});
afterEach(() => query('drop trigger if exists refuse'));

const owner = { user: { id: 1, isOwner: true, canAdd: true } };
const editor = { user: { id: 2, isOwner: false, canAdd: true, canEdit: true } };
type Form = Record<string, string>;
const paramsOf = (path: string) => {
	const [list, id] = path.split('/');
	return { list, id };
};
const move = (list: string, id: string, direction: string, locals: object = owner) =>
	outcome(() => lists.actions.move(event('/gestione', { locals, form: { list, id, direction } })));
const rename = (path: string, form: Form, locals: object = owner) =>
	outcome(() => one.actions.rename(event('/gestione', { locals, params: paramsOf(path), form })));
const remove = (path: string, replacement?: string, locals: object = owner) =>
	outcome(() =>
		one.actions.delete(
			event('/gestione', {
				locals,
				params: paramsOf(path),
				form: replacement === undefined ? {} : { replacement }
			})
		)
	);
const loadLists = (locals: object = owner) =>
	outcome(() => lists.load(event('/gestione', { locals })));
const loadEntry = (path: string, locals: object = owner) =>
	outcome(() => one.load(event('/gestione', { locals, params: paramsOf(path) })));
const clean = (body: string) =>
	body
		.replace(/<!--.*?-->/g, '')
		.replace(/ ?class="[^"]*"/g, '')
		.replace(/\s+/g, ' ');
const showLists = async () =>
	clean(render(ListsPage, { props: { data: await loadLists(), form: null } as never }).body);
const showEntry = async (path: string, form: unknown = null) =>
	clean(render(EntryPage, { props: { data: await loadEntry(path), form } as never }).body);

const log = () => query('select action, user_id, detail from activity order by id');
const everything = async () => [await dump(db), await log()];
const done = { status: 303, location: '/gestione' };
const names = async (list: 'courses' | 'categories' | 'units' | 'tools') =>
	(await readChoices(db))[list].map((e) => e.name);
const tools = async (id: string) => (await getRecipe(db, id))!.tools;
/** `db`, with `meanwhile` run between the check of a write and the write. */
const overtaken = (meanwhile: () => Promise<unknown>) =>
	new Proxy(db, {
		get: (target, key) =>
			key === 'batch'
				? async (statements: Parameters<Db['batch']>[0]) => {
						await meanwhile();
						return target.batch(statements);
					}
				: Reflect.get(target, key)
	});

describe('access', () => {
	it('answers 404 to who is not the owner, changing nothing', async () => {
		const before = await everything();
		for (const answer of [
			await loadLists(editor),
			await loadEntry('strumenti/forno', editor),
			await move('portate', 'primo', 'down', editor),
			await rename('strumenti/forno', { name: 'Fornetto' }, editor),
			await remove('strumenti/ciotola', undefined, editor)
		])
			expect(answer).toMatchObject({ status: 404 });
		expect(await everything()).toEqual(before);
	});

	it('answers 404 for an unknown entry, also to the actions', async () => {
		const before = await everything();
		for (const answer of [
			await loadEntry('portate/nope'),
			await rename('portate/nope', { name: 'X' }),
			await remove('portate/nope')
		])
			expect(answer).toMatchObject({ status: 404 });
		expect(await everything()).toEqual(before);
	});
});

describe('management page', () => {
	it('shows the lists in order, with the uses of each entry', async () => {
		const body = await showLists();
		expect([...body.matchAll(/<h2[^>]*>([^<]*)</g)].map((m) => m[1])).toEqual([
			'Portate',
			'Categorie degli ingredienti',
			'Unità di misura',
			'Strumenti'
		]);
		const rows = [...body.matchAll(/<strong>([^<]*)<\/strong><br\/?>([^<]*?)\s*</g)];
		expect(rows.map((m) => `${m[1]}: ${m[2]}`)).toEqual([
			'Primo: In 1 ricetta',
			'Secondo: Non in uso',
			'Dolce: In 1 ricetta',
			'Antipasto: Non in uso',
			'Verdura: In 1 ingrediente',
			'Ortaggi: In 1 ingrediente',
			'cucchiaio (cucchiai): In 2 ricette',
			'cucchiaione: In 1 ricetta',
			'fetta (fette): In 1 ricetta',
			'spicchio: In 1 ricetta',
			'Ciotola: Non in uso',
			'Forno: In 1 ricetta',
			'Pentola: In 1 ricetta',
			'Pentolone: In 2 ricette'
		]);
	});

	it('names the controls after the entries; only courses and categories move', async () => {
		const body = await showLists();
		const button = (name: string) =>
			body.match(new RegExp(`<button[^>]*aria-label="${name}"[^>]*>`))?.[0];
		expect(button('Sposta su Primo')).toContain('disabled');
		expect(button('Sposta giù Primo')).not.toContain('disabled');
		expect(button('Sposta su Antipasto')).not.toContain('disabled');
		expect(button('Sposta giù Antipasto')).toContain('disabled');
		expect(body.match(/<button/g)).toHaveLength(12);
		expect(body).toContain('action="?/move#categorie"');
		expect(body).toMatch(
			/<a href="\/gestione\/portate\/primo" aria-label="Modifica Primo"[^>]*>Modifica</
		);
	});

	it('says when a list is empty', async () => {
		await query('delete from recipe_tool');
		await query('delete from tool');
		expect(await showLists()).toMatch(/Strumenti<\/h2>\s*<p[^>]*>Nessuna voce\.</);
	});

	it('reads each page with one call to the database', async () => {
		const { calls, db: counted } = countedDb(binding);
		site.db = counted;
		await loadLists();
		expect(calls).toHaveBeenCalledTimes(1);
		await loadEntry('unita/cucchiaio');
		expect(calls).toHaveBeenCalledTimes(2);
	});
});

describe('renaming', () => {
	it('shows the stored values, with a plural only for a unit', async () => {
		const unit = await showEntry('unita/cucchiaio');
		expect(unit).toMatch(/<input id="name"[^>]*value="cucchiaio"/);
		expect(unit).toMatch(/<input id="plural"[^>]*value="cucchiai"/);
		expect(unit).toContain('>Salva</button>');
		const course = await showEntry('portate/primo');
		expect(course).toMatch(/<input id="name"[^>]*value="Primo"/);
		expect(course).not.toContain('Plurale');
	});

	it('cleans and stores the name, keeping the id and the uses', async () => {
		expect(await rename('strumenti/pentolone', { name: '  pentolone  alto ' })).toMatchObject(done);
		expect(await tools('torta')).toEqual(['Pentolone alto']);
		expect(await rename('unita/fetta', { name: 'Fetta', plural: '' })).toMatchObject(done);
		expect(await rename('unita/spicchio', { name: 'spicchio', plural: ' Spicchi ' })).toMatchObject(
			done
		);
		const units = (await getRecipe(db, 'torta'))!.ingredients.map((l) => l.unit);
		expect(units).toContainEqual({ name: 'fetta', plural: null });
		expect(units).toContainEqual({ name: 'spicchio', plural: 'spicchi' });
		expect(await log()).toEqual([
			{ action: 'rename_entry', user_id: 1, detail: 'tools/pentolone' },
			{ action: 'rename_entry', user_id: 1, detail: 'units/fetta' },
			{ action: 'rename_entry', user_id: 1, detail: 'units/spicchio' }
		]);
	});

	it('accepts a change of accents only, and logs nothing when nothing changes', async () => {
		expect(await rename('portate/primo', { name: 'Prìmo' })).toMatchObject(done);
		const before = await everything();
		expect(await rename('portate/primo', { name: ' prìmo ' })).toMatchObject(done);
		expect(await everything()).toEqual(before);
	});

	it('refuses a wrong name or plural, keeping what was typed', async () => {
		const before = await everything();
		const long = 'x'.repeat(5001);
		for (const name of [' ', '!!!', long]) {
			const answer = await rename('portate/primo', { name });
			expect(answer).toMatchObject({ status: 400, data: { name } });
			expect(await showEntry('portate/primo', answer.data)).toMatch(/role="alert"[^>]*>[^<]+</);
		}
		const answer = await rename('unita/fetta', { name: 'fetta', plural: long });
		expect(answer).toMatchObject({ status: 400, data: { plural: long } });
		expect(await everything()).toEqual(before);
	});

	it('refuses a name or plural of another entry of the list, and only of that', async () => {
		const before = await everything();
		const error = (name: string) =>
			`«${name}» è già in elenco: scegli un altro nome, oppure unisci le due voci.`;
		const refused = await rename('portate/primo', { name: ' sécondo ' });
		expect(refused).toMatchObject({ status: 400, data: { renameError: error('Secondo') } });
		const body = await showEntry('portate/primo', refused.data);
		expect(body).toContain(error('Secondo'));
		expect(body).toContain('value=" sécondo "');
		for (const form of [
			{ name: 'Cucchiai', plural: '' },
			{ name: 'fetta', plural: 'cucchiaio' }
		])
			expect(await rename('unita/fetta', form)).toMatchObject({
				status: 400,
				data: { renameError: error('cucchiaio') }
			});
		expect(await everything()).toEqual(before);
		expect(await rename('strumenti/ciotola', { name: 'Primo' })).toMatchObject(done);
	});

	it('tells an entry deleted or a name taken in the meantime from a failed write', async () => {
		site.db = overtaken(() => query("update course set name = 'Terzo' where id = 'dolce'"));
		expect(await rename('portate/primo', { name: 'Terzo' })).toMatchObject({ status: 400 });
		site.db = overtaken(() => query("delete from course where id = 'secondo'"));
		expect(await rename('portate/secondo', { name: 'Altro' })).toMatchObject({ status: 404 });
		site.db = db;
		await query(
			"create trigger refuse before update on course begin select raise(abort, 'refused'); end"
		);
		const failure = await rename('portate/primo', { name: 'Altro' });
		expect(failure).toBeInstanceOf(Error);
		expect(failure.status).toBeUndefined();
		expect(await log()).toEqual([]);
	});
});

describe('confirmation', () => {
	it('offers no replacement for an unused entry', async () => {
		const body = await showEntry('strumenti/ciotola');
		expect(body).toMatch(/popovertarget="delete-entry"[^>]*> ?Elimina ?</);
		for (const text of ['Eliminare «Ciotola»?', 'Non si può annullare.', '>Sì, elimina<'])
			expect(body).toContain(text);
		expect(body).toMatch(/popovertargetaction="hide" autofocus[^>]*> ?Annulla/);
		expect(body).not.toContain('<select');
		expect(body).not.toContain('Le quantità');
	});

	it('asks what replaces a used one', async () => {
		const body = await showEntry('unita/cucchiaio');
		expect(body).toMatch(/popovertarget="delete-entry"[^>]*> ?Unisci o elimina ?</);
		for (const text of [
			'Eliminare «cucchiaio»?',
			'In 2 ricette: scegli la voce che prende il suo posto.',
			'>Al suo posto</label>',
			'Le quantità non cambiano.',
			'Non si può annullare.',
			'>Sì, sostituisci ed elimina<'
		])
			expect(body).toContain(text);
		expect([...body.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1])).toEqual([
			'',
			'cucchiaione',
			'fetta',
			'spicchio'
		]);
		expect(body).not.toMatch(/<option[^>]*selected/);
	});

	it('has no button for the only entry, in use', async () => {
		await query("update recipe set course_id = 'primo'");
		await query("delete from course where id <> 'primo'");
		const body = await showEntry('portate/primo');
		expect(body).toContain("È in uso ed è l'unica voce dell'elenco: per eliminarla serve");
		expect(body).not.toContain('delete-entry');
	});
});

describe('deleting', () => {
	it('removes an unused entry once, keeping the order of the others', async () => {
		expect(await remove('portate/secondo')).toMatchObject(done);
		expect(await names('courses')).toEqual(['Primo', 'Dolce', 'Antipasto']);
		expect(await log()).toEqual([
			{ action: 'delete_entry', user_id: 1, detail: 'courses/secondo' }
		]);
		const after = await everything();
		expect(await remove('portate/secondo')).toMatchObject({ status: 404 });
		expect(await everything()).toEqual(after);
	});

	it('gives the uses to the replacement, in each list', async () => {
		const before = await dump(db);
		expect(await remove('unita/cucchiaione', 'cucchiaio')).toMatchObject(done);
		expect(await remove('categorie/ortaggi', 'verdura')).toMatchObject(done);
		expect(await remove('portate/dolce', 'primo')).toMatchObject(done);
		const torta = (await getRecipe(db, 'torta'))!;
		expect(torta.ingredients[0]).toMatchObject({
			quantity: 2,
			unit: { name: 'cucchiaio', plural: 'cucchiai' }
		});
		expect(torta.courseName).toBe('Primo');
		expect(await query("select category_id from ingredient where id = 'zucca'")).toEqual([
			{ category_id: 'verdura' }
		]);
		expect(await names('units')).toEqual(['cucchiaio', 'fetta', 'spicchio']);
		const after = await dump(db);
		expect(after.course[0]).toEqual(before.course[0]);
		expect(after.recipe.map((r) => r.version)).toEqual(before.recipe.map((r) => r.version));
	});

	it('keeps the first of the two tools of a recipe', async () => {
		expect(await remove('strumenti/pentolone', 'pentola')).toMatchObject(done);
		expect(await tools('pasta')).toEqual(['Pentola', 'Forno']);
		expect(await tools('torta')).toEqual(['Pentola']);
		expect(await log()).toEqual([
			{ action: 'delete_entry', user_id: 1, detail: 'tools/pentolone>pentola' }
		]);
	});

	it('keeps the first also when it is the replacement', async () => {
		expect(await remove('strumenti/pentola', 'pentolone')).toMatchObject(done);
		expect(await tools('pasta')).toEqual(['Pentolone', 'Forno']);
	});

	it('refuses a missing or wrong replacement', async () => {
		const before = await everything();
		for (const to of [undefined, '', 'cucchiaio', 'nope', 'primo'])
			expect(await remove('unita/cucchiaio', to)).toMatchObject({ status: 400 });
		expect(await everything()).toEqual(before);
	});

	it('refuses an entry used in the meantime, then offers the choice', async () => {
		const use = () => query("insert into recipe_tool values ('torta', 5, 'ciotola')");
		site.db = overtaken(use);
		const answer = await remove('strumenti/ciotola');
		site.db = db;
		expect(answer).toMatchObject({
			status: 400,
			data: { deleteError: 'Scegli la voce che prende il suo posto.' }
		});
		const body = await showEntry('strumenti/ciotola', answer.data);
		expect(body).toMatch(/role="alert"[^>]*>Scegli la voce che prende il suo posto\.</);
		expect(body).toContain('<select');
		expect(await tools('torta')).toEqual(['Pentolone', 'Ciotola']);
		expect(await remove('strumenti/ciotola')).toMatchObject({ status: 400 });
		expect(await log()).toEqual([]);
	});

	it('refuses a replacement or an entry gone in the meantime', async () => {
		site.db = overtaken(() => query("delete from tool where id = 'ciotola'"));
		expect(await remove('strumenti/pentolone', 'ciotola')).toMatchObject({ status: 400 });
		expect(await tools('torta')).toEqual(['Pentolone']);
		site.db = overtaken(() => query("delete from course where id = 'secondo'"));
		expect(await remove('portate/secondo')).toMatchObject({ status: 404 });
		expect(await log()).toEqual([]);
	});

	it('throws, keeping everything, when the write fails', async () => {
		await query(
			"create trigger refuse before delete on tool begin select raise(abort, 'refused'); end"
		);
		const before = await everything();
		const failure = await remove('strumenti/pentolone', 'pentola');
		expect(failure).toBeInstanceOf(Error);
		expect(failure.status).toBeUndefined();
		expect(await everything()).toEqual(before);
	});
});

describe('deleted ingredients', () => {
	it('count as uses of their category, told apart', async () => {
		await query("update ingredient set category_id = 'verdura'");
		await deleteIngredient(db, 1, 'zucca');
		expect(await showLists()).toContain('In 2 ingredienti, di cui 1 eliminato');
		await deleteIngredient(db, 1, 'aglio');
		expect(await showEntry('categorie/verdura')).toContain(
			'In 2 ingredienti, di cui 2 eliminati: scegli la voce che prende il suo posto.'
		);
	});

	it('make their category a used one also when it has no other', async () => {
		await deleteIngredient(db, 1, 'zucca');
		const body = await showEntry('categorie/ortaggi');
		expect(body).toContain('In 1 ingrediente, di cui 1 eliminato');
		expect(body).toContain('Unisci o elimina');
	});

	it('move to the category that replaces theirs, and can then be restored', async () => {
		await deleteIngredient(db, 1, 'zucca');
		expect(await remove('categorie/ortaggi')).toMatchObject({ status: 400 });
		expect(await remove('categorie/ortaggi', 'verdura')).toMatchObject(done);
		const zucca = () => query("select category_id, deleted from ingredient where id = 'zucca'");
		expect(await zucca()).toEqual([{ category_id: 'verdura', deleted: 1 }]);
		const draft = {
			name: 'Zucca',
			category: 'verdura',
			cost: 'low',
			diet: 'vegan',
			allergens: ['none']
		};
		const parsed = parseIngredientDraft(JSON.stringify(draft), await readChoices(db));
		if (!parsed.ok) throw new Error('invalid draft');
		const addition = { ingredients: [parsed.draft] };
		expect(await saveAddition(db, 2, 'U2', addition, new FormData())).toEqual({
			ok: true,
			id: 'zucca'
		});
		expect(await zucca()).toEqual([{ category_id: 'verdura', deleted: 0 }]);
	});
});

describe('moving', () => {
	it('swaps with the neighbour, also in the wizard, without a log entry', async () => {
		await move('portate', 'primo', 'down');
		expect(await names('courses')).toEqual(['Secondo', 'Primo', 'Dolce', 'Antipasto']);
		await move('categorie', 'ortaggi', 'up');
		expect(await names('categories')).toEqual(['Ortaggi', 'Verdura']);
		expect((await showLists()).indexOf('Ortaggi')).toBeLessThan(
			(await showLists()).indexOf('Verdura')
		);
		expect(await log()).toEqual([]);
	});

	it('needs one press across a gap or with equal positions', async () => {
		await remove('portate/secondo');
		await move('portate', 'dolce', 'up');
		expect(await names('courses')).toEqual(['Dolce', 'Primo', 'Antipasto']);
		await query('update course set position = 0');
		await move('portate', 'dolce', 'up');
		expect(await names('courses')).toEqual(['Dolce', 'Antipasto', 'Primo']);
	});

	it('changes nothing at the ends or for a wrong request', async () => {
		const before = await everything();
		expect(await move('portate', 'primo', 'up')).toBeUndefined();
		expect(await move('portate', 'antipasto', 'down')).toBeUndefined();
		expect(await move('strumenti', 'forno', 'down')).toMatchObject({ status: 400 });
		expect(await move('altro', 'primo', 'down')).toMatchObject({ status: 400 });
		expect(await move('portate', 'primo', 'left')).toMatchObject({ status: 400 });
		expect(await move('portate', 'nope', 'up')).toMatchObject({ status: 404 });
		expect(await everything()).toEqual(before);
	});
});

describe('drafts opened before', () => {
	const formOf = (draft: object) => {
		const form = new FormData();
		form.set('version', '1');
		form.set('draft', JSON.stringify(draft));
		return form;
	};
	const stored = async (id: string) => (await readRecipeToEdit(db, id))!.draft;
	const add = async (draft: object) => {
		const parsed = parseRecipeDraft(JSON.stringify(draft), await readChoices(db));
		return parsed.ok ? saveAddition(db, 2, 'U2', parsed.draft, new FormData()) : parsed;
	};

	it('refuses an edit and an addition with a merged tool on its question', async () => {
		const draft = await stored('torta');
		await remove('strumenti/pentolone', 'pentola');
		const before = await everything();
		const refused = { ok: false, errors: [{ field: 'tools' }] };
		expect(await saveRecipeEdit(db, 2, 'torta', formOf(draft))).toMatchObject({
			...refused,
			status: 400
		});
		expect(await add({ ...draft, title: 'Crostata' })).toMatchObject(refused);
		expect(await everything()).toEqual(before);
		expect(
			await saveRecipeEdit(db, 2, 'torta', formOf({ ...draft, tools: ['pentola'] }))
		).toMatchObject({ ok: true });
	});

	it('refuses an ingredient with a deleted category', async () => {
		await remove('categorie/ortaggi', 'verdura');
		const draft = {
			name: 'Zucca',
			category: 'ortaggi',
			cost: 'low',
			diet: 'vegan',
			allergens: ['none']
		};
		expect(await saveIngredientEdit(db, 2, 'zucca', formOf(draft))).toMatchObject({
			status: 400,
			errors: [{ field: 'category' }]
		});
	});

	it('saves an edit after a rename and a merge of entries it does not use', async () => {
		const draft = await stored('pasta');
		await rename('portate/primo', { name: 'Primi piatti' });
		await remove('unita/cucchiaione', 'fetta');
		expect(await saveRecipeEdit(db, 2, 'pasta', formOf(draft))).toMatchObject({ ok: true });
		expect((await getRecipe(db, 'pasta'))!.courseName).toBe('Primi piatti');
	});

	it('adds the old name of a renamed or deleted entry again', async () => {
		const draft = await stored('torta');
		await rename('strumenti/pentolone', { name: 'Tegame' });
		await remove('portate/secondo');
		expect(
			await add({
				...draft,
				title: 'Crostata',
				course: 'secondo',
				tools: ['pentolone'],
				new_entries: {
					courses: { secondo: { name: 'Secondo' } },
					tools: { pentolone: { name: 'Pentolone' } }
				}
			})
		).toMatchObject({ ok: true });
		expect(await getRecipe(db, 'crostata')).toMatchObject({
			courseName: 'Secondo',
			tools: ['Pentolone']
		});
		expect(await tools('torta')).toEqual(['Tegame']);
	});
});
