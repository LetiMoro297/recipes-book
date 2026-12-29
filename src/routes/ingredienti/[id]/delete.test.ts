import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EditState } from '../../../lib/add-content/wizard-state.svelte.ts';
import { sanitizeDraft } from '../../../lib/add-content/draft-store.ts';
import { removeEntry, resolveIngredient } from '../../../lib/add-content/lists.ts';
import { entryRows, inputOf, submit } from '../../../lib/add-content/wizard.ts';
import { entryScreen } from '../../../lib/add-content/flow.ts';
import type { FieldScreen } from '../../../lib/add-content/flow.ts';
import { accessDb, outcome, site } from '../../../lib/server/access/test-support.ts';
import { readChoices } from '../../../lib/server/add-content/choices.ts';
import {
	saveAddition,
	saveIngredientEdit,
	saveRecipeEdit
} from '../../../lib/server/add-content/save.ts';
import { readIngredientToEdit, readRecipeToEdit } from '../../../lib/server/add-content/stored.ts';
import { parseIngredientDraft, parseRecipeDraft } from '../../../lib/server/add-content/submit.ts';
import {
	getIngredient,
	getRecipe,
	listCards,
	listIngredientCards,
	listIngredients
} from '../../../lib/server/catalog.ts';
import {
	dump,
	ingredientWith,
	recipeWith,
	validContent
} from '../../../lib/server/content/test-support.ts';
import { writeContent } from '../../../lib/server/content/write.ts';
import type { Db } from '../../../lib/server/db/index.ts';
import { findPhoto } from '../../../lib/server/photos.ts';
import { actions } from './+page.server.ts';

vi.mock('cloudflare:workers', async () => ({
	env: (await import('../../../lib/server/access/test-support.ts')).site.env
}));
vi.mock('../../../lib/server/db/site.ts', () => ({ getDb: () => site.db }));

const { db, query, addUser } = await accessDb();
const webp = Buffer.from('RIFFxxxxWEBP');

beforeEach(async () => {
	site.db = db;
	await writeContent(
		db,
		validContent({
			ingredients: {
				aglio: ingredientWith('name: Aglio', 'months: [6]', 'origin: [IT]', 'allergens: [celery]'),
				olio: ingredientWith('name: Olio', 'allergens: [none]'),
				guanciale: ingredientWith('name: Guanciale', 'diet: none'),
				latte: ingredientWith('name: Latte', 'diet: vegetarian', 'allergens: [milk]'),
				zenzero: ingredientWith('name: Zenzero', 'months: [1]', 'origin: [CN]')
			},
			recipes: {
				pasta: recipeWith(
					'ingredients:\n  - ingredient: aglio\n    quantity: 2\n  - ingredient: olio\n  - ingredient: aglio'
				),
				zuppa: recipeWith(
					'title: Zuppa',
					'ingredients:\n  - ingredient: guanciale\n  - ingredient: latte\n  - ingredient: aglio'
				)
			},
			photos: {
				ingredients: [
					{ name: 'aglio.webp', bytes: webp },
					{ name: 'zenzero.webp', bytes: webp }
				]
			}
		})
	);
	await addUser(1);
	await addUser(2);
});
afterEach(async () => {
	await query('drop trigger if exists refuse');
	vi.restoreAllMocks();
});

const remove = (id = 'aglio', isOwner = true) => {
	const locals = { user: { id: 1, isOwner, canAdd: true, canEdit: true } };
	return outcome(() => actions.delete({ locals, params: { id } } as never));
};
const log = () => query('select action, user_id, detail from activity order by id');
const everything = async () => [await dump(db), await log()];
const rowsOf = async (id: string) => {
	const all: Record<string, Record<string, unknown>[]> = await dump(db);
	return Object.entries(all).flatMap(([table, rows]) =>
		rows
			.filter((r) => r.ingredient_id === id || (table === 'ingredient' && r.id === id))
			.map((r) => ({ table, ...r }))
	);
};
const lines = () => query('select * from recipe_ingredient order by recipe_id, position');

const answers = { category: 'verdura', cost: 'high', diet: 'vegan', allergens: ['none'] };
const formOf = (draft: unknown, extra: Record<string, File | string> = {}) => {
	const form = new FormData();
	form.set('draft', JSON.stringify(draft));
	for (const [key, value] of Object.entries(extra)) form.set(key, value);
	return form;
};
const jpeg = () => new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'a.jpg');

/** Adds an ingredient alone, as the wizard does. */
async function add(name: string, extra: Record<string, File> = {}, target: Db = db) {
	const draft = { name, ...answers };
	const parsed = parseIngredientDraft(JSON.stringify(draft), await readChoices(db));
	if (!parsed.ok) throw new Error('invalid draft');
	const form = formOf(draft, extra);
	return saveAddition(target, 2, 'U2', { ingredients: [parsed.draft] }, form);
}

const torta = {
	title: 'Torta',
	description: 'Buona.',
	servings: 4,
	prep_minutes: 10,
	difficulty: 1,
	course: 'dolce',
	lines_grouped: false,
	steps_grouped: false,
	ingredients: [{ ingredient: 'aglio' }],
	new_ingredients: { aglio: 'Aglio' },
	ingredient_drafts: { aglio: answers },
	steps: [{ text: 'Cuoci.' }]
};
/** Adds a recipe, as the wizard does. */
async function addRecipe(draft: object, extra: Record<string, File> = {}, target: Db = db) {
	const parsed = parseRecipeDraft(JSON.stringify(draft), await readChoices(db));
	if (!parsed.ok) return parsed;
	return saveAddition(target, 2, 'U2', parsed.draft, formOf(draft, extra));
}

/** Saves the edit of `pasta` with some answers changed. */
async function editPasta(changes: object = {}) {
	const { draft, version } = (await readRecipeToEdit(db, 'pasta'))!;
	const form = formOf({ ...draft, ...changes }, { version: String(version) });
	return saveRecipeEdit(db, 2, 'pasta', form);
}

/** `target`, with `meanwhile` run right before its first batch of more than 4 statements: the write of a save. */
const overtaken = (meanwhile: () => Promise<unknown>) => {
	let done = false;
	return new Proxy(db, {
		get(target, key) {
			if (key !== 'batch') return Reflect.get(target, key);
			return async (statements: Parameters<Db['batch']>[0]) => {
				if (statements.length > 4 && !done) {
					done = true;
					await meanwhile();
				}
				return target.batch(statements);
			};
		}
	});
};

describe('deleting an ingredient', () => {
	it('is for the owner only, and refuses an unknown or deleted one', async () => {
		const before = await everything();
		expect(await remove('aglio', false)).toMatchObject({ status: 404 });
		expect(await remove('nope')).toMatchObject({ status: 404 });
		expect(await everything()).toEqual(before);
		await remove();
		const after = await everything();
		expect(await remove()).toMatchObject({ status: 404 });
		expect(await everything()).toEqual(after);
	});

	it('removes an unused one with everything, and logs it', async () => {
		expect(await rowsOf('zenzero')).toHaveLength(4);
		expect(await remove('zenzero')).toMatchObject({ status: 303, location: '/ingredienti' });
		expect(await rowsOf('zenzero')).toEqual([]);
		expect(await getIngredient(db, 'zenzero')).toBeUndefined();
		expect(await log()).toEqual([{ action: 'delete_ingredient', user_id: 1, detail: 'zenzero' }]);
	});

	it('keeps a used one as deleted, without photo, and leaves the recipes as they are', async () => {
		const before = await lines();
		const rows = await rowsOf('aglio');
		expect(await remove()).toMatchObject({ status: 303, location: '/ingredienti' });
		expect(await rowsOf('aglio')).toEqual(
			rows
				.filter((r) => r.table !== 'ingredient_photo')
				.map((r) => (r.table === 'ingredient' ? { ...r, photo: null, deleted: 1 } : r))
		);
		expect(await lines()).toEqual(before);
		expect(await findPhoto(db, 'ingredients', 'aglio')).toBeUndefined();
	});

	it.each(['aglio', 'zenzero'])('writes nothing when the write of %s fails', async (id) => {
		await query(
			"create trigger refuse before delete on ingredient_photo begin select raise(abort, 'refused'); end"
		);
		const before = await everything();
		const failure = await remove(id);
		expect(failure).toBeInstanceOf(Error);
		expect(failure.status).toBeUndefined();
		expect(await everything()).toEqual(before);
	});

	it('is not listed, offered or editable, and has no card', async () => {
		await remove();
		expect((await listIngredients(db)).map((i) => i.id)).not.toContain('aglio');
		expect(await listIngredientCards(db, ['aglio', 'olio'])).toMatchObject([{ id: 'olio' }]);
		expect((await readChoices(db)).ingredients.map((i) => i.id)).not.toContain('aglio');
		expect((await readChoices(db)).kept).toBeUndefined();
		expect(await readIngredientToEdit(db, 'aglio')).toBeUndefined();
		expect(await getIngredient(db, 'aglio')).toMatchObject({ deleted: true, name: 'Aglio' });
		// A draft from before the deletion.
		const before = await everything();
		const draft = { ...torta, new_ingredients: {}, ingredient_drafts: {} };
		expect(await addRecipe(draft)).toMatchObject({
			ok: false,
			errors: [{ field: 'ingredients', entry: { number: 1, field: 'ingredient' } }]
		});
		expect(await everything()).toEqual(before);
	});
});

describe('a recipe with a missing ingredient', () => {
	it('keeps the lines, names it once and counts only the others', async () => {
		await remove();
		const pasta = (await getRecipe(db, 'pasta'))!;
		expect(pasta.ingredients.map((i) => [i.name, i.quantity, !!i.missing])).toEqual([
			['Aglio', 2, true],
			['Olio', null, false],
			['Aglio', null, true]
		]);
		expect(pasta).toMatchObject({ missingIngredients: ['Aglio'], allergens: [], diet: 'vegan' });
		await remove('olio');
		expect((await getRecipe(db, 'pasta'))!.missingIngredients).toEqual(['Aglio', 'Olio']);
		const card = (await listCards(db)).find((c) => c.id === 'pasta')!;
		expect(card.missingIngredients).toEqual(['Aglio', 'Olio']);
		expect(card.ingredients.map((i) => i.missing)).toEqual([true, true]);
	});

	it('computes diet and unstated allergens without them', async () => {
		await query("update ingredient set no_allergens = 0 where id = 'guanciale'");
		expect((await getRecipe(db, 'zuppa'))!.unstatedAllergens).toEqual(['Guanciale']);
		await remove('guanciale');
		await remove('latte');
		expect(await getRecipe(db, 'zuppa')).toMatchObject({
			diet: 'vegan',
			allergens: ['celery'],
			unstatedAllergens: []
		});
		await remove();
		expect(await getRecipe(db, 'zuppa')).toMatchObject({ diet: 'none', allergens: [] });
	});
});

describe('the edit of a recipe with a missing ingredient', () => {
	const screen = (number: number, draft: object) =>
		entryScreen('ingredients', number, 'ingredient', draft as never) as FieldScreen;

	it('keeps the line on the screens, marked, and on save', async () => {
		await remove();
		const choices = await readChoices(db, 'pasta');
		expect(choices.kept).toEqual([{ id: 'aglio', name: 'Aglio' }]);
		expect(choices.ingredients.map((c) => c.name)).not.toContain('Aglio');
		const { draft } = (await readRecipeToEdit(db, 'pasta'))!;
		expect(entryRows('ingredients', draft, choices)).toMatchObject([
			{ text: '2 Aglio', missing: true, isNew: false },
			{ text: 'Olio' },
			{ text: 'Aglio', missing: true }
		]);
		expect(entryRows('ingredients', draft, choices).some((r) => r.problem)).toBe(false);
		const first = screen(1, draft);
		expect(inputOf(first, draft, choices)).toBe('Aglio');
		const passed = submit(first, draft, 'Aglio', choices, 'next').draft;
		expect(passed.ingredients).toEqual(draft.ingredients);
		expect(passed.new_ingredients).toBeUndefined();
		// Anywhere else the name is a new ingredient.
		expect(resolveIngredient('aglio', choices)).toEqual({ value: 'aglio', name: 'aglio' });
		expect(await editPasta({ title: 'Pasta nuova' })).toEqual({ ok: true, id: 'pasta' });
		expect((await getRecipe(db, 'pasta'))!.missingIngredients).toEqual(['Aglio']);
		expect((await getIngredient(db, 'aglio'))!.deleted).toBe(true);
	});

	it('leaves the line missing when an added line of the same name is removed', async () => {
		await remove();
		const choices = await readChoices(db, 'pasta');
		const stored = (await readRecipeToEdit(db, 'pasta'))!.draft;
		const type = (draft: typeof stored, name: string) =>
			submit(screen(4, draft), draft, name, choices, 'next').draft;
		// Another case than the deleted one's name, also passed through once more.
		const added = type(type(stored, 'aglio'), 'aglio');
		expect(added.new_ingredients).toEqual({ aglio: 'aglio' });
		// The mark survives a reload of the unsaved changes.
		const reloaded = sanitizeDraft('recipe', JSON.parse(JSON.stringify(added)));
		for (const draft of [added, reloaded]) {
			const removed = removeEntry(draft, 'ingredients', 4);
			expect(removed.new_ingredients).toBeUndefined();
			expect(entryRows('ingredients', removed, choices)).toMatchObject([
				{ missing: true, isNew: false },
				{ text: 'Olio' },
				{ missing: true, isNew: false }
			]);
		}
		// Another ingredient typed there does the same.
		expect(type(added, 'Olio').new_ingredients).toBeUndefined();
		// The added line alone still restores it.
		expect(removeEntry(added, 'ingredients', 1).new_ingredients).toEqual({ aglio: 'aglio' });
		expect(await editPasta(removeEntry(added, 'ingredients', 4))).toMatchObject({ ok: true });
		expect((await getIngredient(db, 'aglio'))!.deleted).toBe(true);
	});

	it('refuses the old name of a renamed one on the line where it is typed', async () => {
		await query("update ingredient set name = 'Pomodorino' where id = 'zenzero'");
		await query("update recipe_ingredient set ingredient_id = 'zenzero' where position = 1");
		await remove('zenzero');
		const choices = await readChoices(db, 'pasta');
		const { draft } = (await readRecipeToEdit(db, 'pasta'))!;
		// The added line, and the kept one itself.
		for (const number of [4, 2])
			expect(submit(screen(number, draft), draft, 'Zenzero', choices, 'next')).toEqual({
				draft,
				error: 'L\'id "zenzero" esiste già: scegli un altro nome.'
			});
		expect(entryRows('ingredients', draft, choices)[1]).toMatchObject({
			text: 'Pomodorino',
			missing: true,
			isNew: false
		});
		expect(resolveIngredient('Pomodorino', choices, 'zenzero')).toEqual({ value: 'zenzero' });
	});

	it('has no missing ingredient once the lines are replaced', async () => {
		await remove();
		expect(await editPasta({ ingredients: [{ ingredient: 'olio' }] })).toMatchObject({ ok: true });
		expect((await getRecipe(db, 'pasta'))!.missingIngredients).toEqual([]);
	});

	it('restores it from a new line of the same name', async () => {
		await remove();
		const changes = {
			ingredients: [{ ingredient: 'aglio' }, { ingredient: 'aglio' }],
			new_ingredients: { aglio: 'Aglio' },
			ingredient_drafts: { aglio: answers }
		};
		expect(await editPasta(changes)).toEqual({ ok: true, id: 'pasta' });
		const pasta = (await getRecipe(db, 'pasta'))!;
		expect(pasta.missingIngredients).toEqual([]);
		expect(pasta.ingredients.map((i) => i.id)).toEqual(['aglio', 'aglio']);
	});
});

describe('restoring by the same name', () => {
	it('restores one added alone, with the new answers only', async () => {
		await remove();
		expect(await add('àglio!')).toEqual({ ok: true, id: 'aglio' });
		expect(await getIngredient(db, 'aglio')).toMatchObject({
			name: 'àglio!',
			deleted: false,
			cost: 'high',
			months: [],
			origin: [],
			allergens: [],
			noAllergens: true,
			photo: null
		});
		expect((await getRecipe(db, 'pasta'))!.missingIngredients).toEqual([]);
		const version = (await getIngredient(db, 'aglio'))!.version;
		expect(version % 1_000_000).toBe(1);
		expect(version).toBeGreaterThan(1_000_000);
		expect((await log()).map((e) => e.action)).toEqual(['delete_ingredient']);
	});

	it('restores one into a category just created, alone or in a recipe', async () => {
		const new_entries = { categories: { spezie: { name: 'Spezie' } } };
		const spiced = { ...answers, category: 'spezie' };
		await remove();
		const draft = { name: 'Aglio', ...spiced, new_entries };
		const parsed = parseIngredientDraft(JSON.stringify(draft), await readChoices(db));
		if (!parsed.ok) throw new Error('invalid draft');
		const addition = { ingredients: [parsed.draft], newEntries: parsed.newEntries };
		expect(await saveAddition(db, 2, 'U2', addition, formOf(draft))).toMatchObject({ ok: true });
		expect(await getIngredient(db, 'aglio')).toMatchObject({
			deleted: false,
			categoryName: 'Spezie'
		});

		await remove();
		const changes = {
			ingredients: [{ ingredient: 'aglio' }, { ingredient: 'aglio' }],
			new_ingredients: { aglio: 'Aglio' },
			ingredient_drafts: { aglio: { ...answers, category: 'erbe' } },
			new_entries: { categories: { erbe: { name: 'Erbe' } } }
		};
		expect(await editPasta(changes)).toMatchObject({ ok: true });
		expect(await getIngredient(db, 'aglio')).toMatchObject({ categoryName: 'Erbe' });
	});

	it('restores one new in a recipe, with the photo sent', async () => {
		await remove();
		expect(await addRecipe(torta, { 'photo:aglio': jpeg() })).toEqual({ ok: true, id: 'torta' });
		expect((await getIngredient(db, 'aglio'))!.deleted).toBe(false);
		expect(await findPhoto(db, 'ingredients', 'aglio')).toEqual(await jpeg().bytes());
		expect((await getRecipe(db, 'torta'))!.ingredients.map((i) => i.id)).toEqual(['aglio']);
	});

	/** `zenzero` renamed "Pomodorino", used by `pasta` and then deleted. */
	async function deletedRenamed() {
		await query("update ingredient set name = 'Pomodorino' where id = 'zenzero'");
		await query("update recipe_ingredient set ingredient_id = 'zenzero' where position = 1");
		await remove('zenzero');
	}

	it('restores a renamed one by its last name, keeping the id', async () => {
		await deletedRenamed();
		const draft = {
			...torta,
			ingredients: [{ ingredient: 'pomodorino' }],
			new_ingredients: { pomodorino: 'Pomodorino' },
			ingredient_drafts: { pomodorino: answers }
		};
		expect(await addRecipe(draft, { 'photo:pomodorino': jpeg() })).toMatchObject({ ok: true });
		expect(await getIngredient(db, 'zenzero')).toMatchObject({
			name: 'Pomodorino',
			deleted: false,
			photo: 'zenzero.jpg'
		});
		expect((await getRecipe(db, 'torta'))!.ingredients.map((i) => i.id)).toEqual(['zenzero']);
		expect(await getIngredient(db, 'pomodorino')).toBeUndefined();
	});

	it('answers the stored id for a renamed one added alone', async () => {
		await deletedRenamed();
		expect(await add('Pomodorino')).toEqual({ ok: true, id: 'zenzero' });
	});

	it('refuses the old name, and a rename to the deleted name', async () => {
		await deletedRenamed();
		const before = await everything();
		expect(await add('Zenzero')).toMatchObject({
			errors: [{ message: 'L\'id "zenzero" esiste già: scegli un altro nome.' }]
		});
		const stored = (await readIngredientToEdit(db, 'olio'))!;
		const form = formOf({ ...stored.draft, name: 'Pomodorino' }, { version: '1' });
		expect(await saveIngredientEdit(db, 2, 'olio', form)).toMatchObject({
			errors: [{ field: 'name' }]
		});
		expect(await everything()).toEqual(before);
	});

	it.each([
		[
			'alone',
			() =>
				add(
					'Aglio',
					{},
					overtaken(() => add('AGLIO'))
				)
		],
		[
			'in a recipe',
			() =>
				addRecipe(
					torta,
					{},
					overtaken(() => add('AGLIO'))
				)
		]
	])('writes only the first of two restores, %s', async (_, second) => {
		await remove();
		expect(await second()).toMatchObject({
			ok: false,
			status: 400,
			errors: [{ message: expect.stringContaining('appena') }]
		});
		expect((await getIngredient(db, 'aglio'))!.name).toBe('AGLIO');
		expect(await getRecipe(db, 'torta')).toBeUndefined();
	});

	it('writes nothing when the write fails', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		await remove();
		await query(
			"create trigger refuse before insert on recipe_step begin select raise(abort, 'refused'); end"
		);
		const before = await everything();
		expect(await addRecipe(torta)).toMatchObject({ status: 500 });
		expect(await everything()).toEqual(before);
	});
});

describe('versions of an added ingredient', () => {
	const versionOf = async (id: string) => (await readIngredientToEdit(db, id))!.version;
	const perSeries = 1_000_000;

	it('grows by one at every edit, in the series it started', async () => {
		await add('Pepe');
		const first = await versionOf('pepe');
		expect(first % perSeries).toBe(1);
		expect(first).toBeGreaterThan(perSeries);
		for (const next of [first + 1, first + 2]) {
			const { draft, version } = (await readIngredientToEdit(db, 'pepe'))!;
			const form = formOf(draft, { version: String(version) });
			expect(await saveIngredientEdit(db, 2, 'pepe', form)).toMatchObject({ ok: true });
			expect(await versionOf('pepe')).toBe(next);
		}
	});

	it('has another series when added again after its removal', async () => {
		await add('Pepe');
		const first = await versionOf('pepe');
		await remove('pepe');
		await add('Pepe');
		const second = await versionOf('pepe');
		expect(Math.floor(second / perSeries)).not.toBe(Math.floor(first / perSeries));
	});
});

describe('old edits of a deleted ingredient', () => {
	/** The form of an edit of an ingredient stored before the deletion. */
	async function oldEdit(id = 'aglio') {
		const { draft, version } = (await readIngredientToEdit(db, id))!;
		return formOf({ ...draft, cost: 'medium' }, { version: String(version) });
	}

	it.each([
		['deleted', async () => {}],
		['restored', async () => add('Aglio')]
	])('answers `undefined` once it was %s', async (_, then) => {
		const form = await oldEdit();
		await remove();
		await then();
		const before = await everything();
		expect(await saveIngredientEdit(db, 2, 'aglio', form)).toBeUndefined();
		expect(await everything()).toEqual(before);
	});

	it('answers `undefined` to an edit of an unused one added again', async () => {
		const form = await oldEdit('zenzero');
		await remove('zenzero');
		await add('Zenzero');
		expect(await saveIngredientEdit(db, 2, 'zenzero', form)).toBeUndefined();
	});

	it('answers `undefined` when it is deleted between the check and the write', async () => {
		const form = await oldEdit();
		let after: unknown;
		const meanwhile = overtaken(async () => {
			await remove();
			after = await everything();
		});
		expect(await saveIngredientEdit(meanwhile, 2, 'aglio', form)).toBeUndefined();
		expect(await everything()).toEqual(after);
	});

	it('does not restore kept changes onto the new one', async () => {
		const stored = new Map<string, string>();
		const storage = {
			getItem: (k: string) => stored.get(k) ?? null,
			setItem: (k: string, v: string) => stored.set(k, v),
			removeItem: (k: string) => stored.delete(k)
		} as unknown as Storage;
		const old = new EditState('ingredient', (await readIngredientToEdit(db, 'aglio'))!, storage);
		old.move({ ...old.draft, cost: 'medium' });
		await remove();
		await add('Aglio');
		const edit = new EditState('ingredient', (await readIngredientToEdit(db, 'aglio'))!, storage);
		edit.restore();
		expect(edit.restored).toBe(false);
		expect(edit.draft.cost).toBe('high');
		expect(stored.size).toBe(0);
	});
});
