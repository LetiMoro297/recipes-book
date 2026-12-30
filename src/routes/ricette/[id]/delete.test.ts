import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { accessDb, outcome, site } from '../../../lib/server/access/test-support.ts';
import { readChoices } from '../../../lib/server/add-content/choices.ts';
import { saveAddition, saveRecipeEdit } from '../../../lib/server/add-content/save.ts';
import { readRecipeToEdit } from '../../../lib/server/add-content/stored.ts';
import { parseRecipeDraft } from '../../../lib/server/add-content/submit.ts';
import {
	dump,
	ingredientWith,
	recipeWith,
	validContent
} from '../../../lib/server/content/test-support.ts';
import { writeContent } from '../../../lib/server/content/write.ts';
import type { Db } from '../../../lib/server/db/index.ts';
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
			ingredients: { aglio: ingredientWith('name: Aglio') },
			recipes: {
				pasta: recipeWith('ingredients:\n  - ingredient: aglio'),
				torta: recipeWith(
					'title: Torta',
					'tools: [padella, forno]',
					'ingredients:\n  - ingredient: aglio',
					'steps:\n  - Mescolare\n  - Cuocere'
				)
			},
			photos: { recipes: [{ name: 'torta.webp', bytes: webp }] }
		})
	);
	await addUser(1);
	await addUser(2);
});
afterEach(async () => {
	await query('drop trigger if exists refuse');
});

const remove = (id = 'torta', { userId = 1, isOwner = true } = {}) => {
	const locals = { user: { id: userId, isOwner, canAdd: true, canEdit: true } };
	return outcome(() => actions.delete({ locals, params: { id } } as never));
};
const log = () => query('select action, user_id, detail from activity order by id');
const everything = async () => [await dump(db), await log()];
const deleted = { status: 303, location: '/schedario' };

/** The form of an edit of `torta` with a new ingredient. */
const editWithChili = async () => {
	const { draft } = (await readRecipeToEdit(db, 'torta'))!;
	const form = new FormData();
	form.set('version', '1');
	form.set(
		'draft',
		JSON.stringify({
			...draft,
			ingredients: [{ ingredient: 'aglio' }, { ingredient: 'peperoncino' }],
			new_ingredients: { peperoncino: 'Peperoncino' },
			ingredient_drafts: {
				peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none'] }
			}
		})
	);
	return form;
};

describe('deleting a recipe', () => {
	it('removes its rows only, and logs it keeping the earlier entries', async () => {
		await query(
			`insert into activity (at, action, user_id, detail)
			values (1, 'add_recipe', 2, 'torta'), (2, 'edit_recipe', 2, 'torta')`
		);
		const before: Record<string, Record<string, unknown>[]> = await dump(db);
		expect(await remove()).toMatchObject(deleted);
		const others = Object.fromEntries(
			Object.entries(before).map(([table, rows]) => [
				table,
				rows.filter((r) => r.recipe_id !== 'torta' && !(table === 'recipe' && r.id === 'torta'))
			])
		);
		expect(await dump(db)).toEqual(others);
		for (const table of ['recipe_tool', 'recipe_ingredient', 'recipe_step', 'recipe_photo'])
			expect(before[table].some((r) => r.recipe_id === 'torta')).toBe(true);
		expect(await log()).toEqual([
			{ action: 'add_recipe', user_id: 2, detail: 'torta' },
			{ action: 'edit_recipe', user_id: 2, detail: 'torta' },
			{ action: 'delete_recipe', user_id: 1, detail: 'torta' }
		]);
	});

	it('refuses who is not the owner, the author and the level edit included', async () => {
		await query("update recipe set author = 'U2'");
		const before = await everything();
		expect(await remove('torta', { userId: 2, isOwner: false })).toMatchObject({ status: 404 });
		expect(await everything()).toEqual(before);
	});

	it('answers 404 for an unknown or already deleted recipe, writing nothing', async () => {
		const before = await everything();
		expect(await remove('nope')).toMatchObject({ status: 404 });
		expect(await everything()).toEqual(before);
		expect(await remove()).toMatchObject(deleted);
		const after = await everything();
		expect(await remove()).toMatchObject({ status: 404 });
		expect(await everything()).toEqual(after);
	});

	it('throws, keeping the recipe and the log, when the write fails', async () => {
		await query(
			"create trigger refuse before delete on recipe begin select raise(abort, 'refused'); end"
		);
		const before = await everything();
		const failure = await remove();
		expect(failure).toBeInstanceOf(Error);
		expect(failure.status).toBeUndefined();
		expect(await everything()).toEqual(before);
	});

	/** Deletes `torta` and adds it again with the same answers. */
	const addAgain = async () => {
		const { draft } = (await readRecipeToEdit(db, 'torta'))!;
		await remove();
		const parsed = parseRecipeDraft(JSON.stringify(draft), await readChoices(db));
		if (!parsed.ok) throw new Error('invalid draft');
		expect(await saveAddition(db, 1, 'U1', parsed.draft, new FormData())).toEqual({
			ok: true,
			id: 'torta'
		});
		return (await readRecipeToEdit(db, 'torta'))!.version;
	};

	/** `db`, with `meanwhile` run between the check of an edit and its write. */
	const overtaken = (meanwhile: () => Promise<unknown>) => {
		let done = false;
		return new Proxy(db, {
			get(target, key) {
				if (key !== 'batch') return Reflect.get(target, key);
				return async (statements: Parameters<Db['batch']>[0]) => {
					// Only the write of the edit: reading the choices uses batches too.
					if (statements.length > 4 && !done) {
						done = true;
						await meanwhile();
					}
					return target.batch(statements);
				};
			}
		});
	};

	it('frees the id for a new recipe with the same title, of another series each time', async () => {
		const first = await addAgain();
		const second = await addAgain();
		for (const version of [first, second]) {
			expect(version % 1_000_000).toBe(1);
			expect(version).toBeGreaterThan(1_000_000);
		}
		expect(second).not.toBe(first);
	});

	it('refuses a second save of one version of a new recipe as a conflict', async () => {
		const version = await addAgain();
		const form = await editWithChili();
		form.set('version', String(version));
		expect(await saveRecipeEdit(db, 2, 'torta', form)).toMatchObject({ ok: true });
		expect((await readRecipeToEdit(db, 'torta'))!.version).toBe(version + 1);
		expect(await saveRecipeEdit(db, 2, 'torta', form)).toMatchObject({ status: 409 });
	});

	it('answers `undefined` to an edit of the recipe it replaced, storing nothing', async () => {
		// From the first load: series 0.
		const form = await editWithChili();
		await addAgain();
		const before = await everything();
		expect(await saveRecipeEdit(db, 2, 'torta', form)).toBeUndefined();
		expect(await everything()).toEqual(before);
	});

	it('answers `undefined` to an edit of a recipe added again during the save', async () => {
		const form = await editWithChili();
		let after: unknown;
		const meanwhile = overtaken(async () => {
			await addAgain();
			after = await everything();
		});
		expect(await saveRecipeEdit(meanwhile, 2, 'torta', form)).toBeUndefined();
		expect(after).toBeDefined();
		expect(await everything()).toEqual(after);
	});

	it('answers `undefined` to an edit saved after it, storing nothing', async () => {
		const form = await editWithChili();
		await remove();
		const before = await everything();
		expect(await saveRecipeEdit(db, 2, 'torta', form)).toBeUndefined();
		expect(await everything()).toEqual(before);
	});

	it('answers `undefined` to an edit it overtakes between the check and the write', async () => {
		const form = await editWithChili();
		let after: unknown;
		const meanwhile = overtaken(async () => {
			await remove();
			after = await everything();
		});
		expect(await saveRecipeEdit(meanwhile, 2, 'torta', form)).toBeUndefined();
		expect(after).toBeDefined();
		expect(await everything()).toEqual(after);
	});
});
