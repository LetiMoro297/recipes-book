import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import { EditState, WizardState } from './wizard-state.svelte.ts';

const fakeStorage = (items = new Map<string, string>()) =>
	({
		getItem: (k: string) => items.get(k) ?? null,
		setItem: (k: string, v: string) => void items.set(k, v),
		removeItem: (k: string) => void items.delete(k)
	}) as Storage;
const noChoices: Choices = { courses: [], categories: [], units: [], tools: [], ingredients: [] };

describe('wizard state', () => {
	it('restores the stored draft and stores every move', () => {
		const storage = fakeStorage();
		const wizard = new WizardState('recipe', storage);
		wizard.move({ title: 'Torta' });
		const again = new WizardState('recipe', storage);
		expect(again.draft).toEqual({});
		again.restore();
		expect(again.draft).toEqual({ title: 'Torta' });
		again.discard();
		expect(storage.getItem('ricettario:aggiungi:ricetta')).toBeNull();
	});

	describe('photos', () => {
		const photo = new File(['a'], 'torta.jpg');
		const other = new File(['b'], 'peperoncino.jpg');
		const draft = {
			title: 'Torta',
			ingredients: [{ ingredient: 'peperoncino' }],
			new_ingredients: { peperoncino: 'Peperoncino' }
		};
		const withPhotos = async (storage = fakeStorage()) => {
			const wizard = new WizardState('recipe', storage, async (file) => file);
			wizard.move(draft);
			await wizard.setPhoto('photo', photo);
			await wizard.setPhoto('photo:peperoncino', other);
			return wizard;
		};

		it('keeps them across screens, with no trace in the storage', async () => {
			const items = new Map<string, string>();
			const wizard = await withPhotos(fakeStorage(items));
			const moved = { ...draft, title: 'Crostata' };
			wizard.move(moved);
			expect(wizard.photosToSend(noChoices)).toEqual({ photo, 'photo:peperoncino': other });
			const reference = new Map<string, string>();
			new WizardState('recipe', fakeStorage(reference)).move(moved);
			expect(items).toEqual(reference);
		});

		it('replaces and removes one', async () => {
			const wizard = await withPhotos();
			await wizard.setPhoto('photo', other);
			expect(wizard.photosToSend(noChoices).photo).toBe(other);
			await wizard.setPhoto('photo');
			expect(wizard.photosToSend(noChoices)).toEqual({ 'photo:peperoncino': other });
		});

		it('does not send the photo of an ingredient no longer pending', async () => {
			const wizard = await withPhotos();
			wizard.move({ ...draft, ingredients: [] });
			expect(wizard.photosToSend(noChoices)).toEqual({ photo });
		});

		it('drops them after the save', async () => {
			const wizard = await withPhotos();
			wizard.discard();
			expect(wizard.photos).toEqual({});
		});

		/** A wizard whose preparations end when told: `ends[i]` settles the i-th choice. */
		const slow = () => {
			const ends: { resolve: (file: File) => void; reject: (e: Error) => void }[] = [];
			const wizard = new WizardState('recipe', fakeStorage(), () => {
				const { promise, resolve, reject } = Promise.withResolvers<File>();
				ends.push({ resolve, reject });
				return promise;
			});
			return { wizard, ends };
		};

		it('tells one being prepared, and keeps the one before when it is unreadable', async () => {
			const { wizard, ends } = slow();
			const first = wizard.setPhoto('photo', photo);
			expect(wizard.photoStatus).toEqual({ photo: 'preparing' });
			expect(wizard.photos).toEqual({});
			ends[0].resolve(photo);
			await first;
			expect(wizard.photoStatus).toEqual({});
			const second = wizard.setPhoto('photo', other);
			ends[1].reject(new Error('unreadable'));
			await second;
			expect(wizard.photoStatus).toEqual({ photo: 'unreadable' });
			expect(wizard.photos.photo).toBe(photo);
		});

		it('keeps the last choice, whichever preparation ends last', async () => {
			const { wizard, ends } = slow();
			const choices = [wizard.setPhoto('photo', photo), wizard.setPhoto('photo', other)];
			ends[1].resolve(other);
			await choices[1];
			ends[0].resolve(photo);
			await choices[0];
			expect(wizard.photos.photo).toBe(other);
			expect(wizard.photoStatus).toEqual({});
		});

		it('keeps none when it is removed, or the draft saved, while being prepared', async () => {
			for (const leave of ['remove', 'save']) {
				const { wizard, ends } = slow();
				const choice = wizard.setPhoto('photo', photo);
				if (leave === 'remove') await wizard.setPhoto('photo');
				else wizard.discard();
				ends[0].resolve(photo);
				await choice;
				expect(wizard.photos, leave).toEqual({});
				expect(wizard.photoStatus, leave).toEqual({});
			}
		});
	});

	it('gives the first open screen for a screen out of reach', () => {
		const wizard = new WizardState('recipe', fakeStorage());
		expect(wizard.redirectTarget('servings', noChoices)).toBe('/aggiungi/ricetta/title');
		expect(wizard.redirectTarget('title', noChoices)).toBeUndefined();
		wizard.move({ title: 'Torta', description: 'Buona.' });
		expect(wizard.redirectTarget('servings', noChoices)).toBeUndefined();
		expect(wizard.redirectTarget('riepilogo', noChoices)).toBe('/aggiungi/ricetta/servings');
	});

	it('replaces an entry address the draft does not reach', () => {
		const choices = {
			...noChoices,
			courses: [{ id: 'primo', name: 'Primo' }],
			ingredients: [{ id: 'aglio', name: 'Aglio' }]
		};
		const at = (draft: Record<string, unknown>, number: string, field: string) => {
			const wizard = new WizardState('recipe', fakeStorage());
			wizard.move(draft);
			return wizard.redirectTarget('ingredients', choices, { number, field });
		};
		const upTo = {
			title: 'Torta',
			description: 'Buona.',
			servings: 4,
			prep_minutes: 10,
			difficulty: 2,
			course: 'primo',
			lines_grouped: false
		};
		const one = { ...upTo, ingredients: [{ ingredient: 'aglio' }] };
		expect(at({}, '1', 'ingredient')).toBe('/aggiungi/ricetta/title');
		expect(at(one, '3', 'ingredient')).toBe('/aggiungi/ricetta/ingredients');
		expect(at(one, '1', 'unit')).toBe('/aggiungi/ricetta/ingredients');
		expect(
			at({ ...upTo, ingredients: [{ ingredient: 'aglio', quantity: 2 }] }, '1', 'unit')
		).toBeUndefined();
	});

	it('keeps working when the storage is not available', () => {
		const wizard = new WizardState('ingredient', {} as Storage);
		wizard.restore();
		wizard.move({ name: 'Aglio' });
		expect(wizard.draft).toEqual({ name: 'Aglio' });
	});

	it('leaves the redirect of a successful save alone', () => {
		const wizard = new WizardState('ingredient', fakeStorage());
		const zenzero = { name: 'Zenzero', category: 'verdura', cost: 'low', diet: 'vegan' };
		wizard.move({ ...zenzero, allergens: ['none'] });
		expect(
			wizard.redirectTarget('riepilogo', {
				...noChoices,
				categories: [{ id: 'verdura', name: 'Verdura' }]
			})
		).toBeUndefined();
		wizard.discard();
		expect(wizard.draft).toEqual({});
		expect(wizard.redirectTarget('riepilogo', noChoices)).toBeUndefined();
		expect(
			new WizardState('ingredient', fakeStorage()).redirectTarget('riepilogo', noChoices)
		).toBe('/aggiungi/ingrediente/name');
	});

	it('reaches the entries of a new ingredient only in order and through the hub', () => {
		const choices = {
			...noChoices,
			courses: [{ id: 'dolce', name: 'Dolce' }],
			categories: [{ id: 'verdura', name: 'Verdura' }]
		};
		const upToSteps = {
			title: 'Torta',
			description: 'Buona.',
			servings: 2,
			prep_minutes: 10,
			difficulty: 3,
			course: 'dolce',
			lines_grouped: false,
			steps_grouped: false,
			ingredients: [{ ingredient: 'peperoncino' }],
			new_ingredients: { peperoncino: 'Peperoncino' },
			steps: [{ text: 'Cuoci.' }]
		};
		const wizard = new WizardState('recipe', fakeStorage());
		wizard.move({ ...upToSteps, ingredient_drafts: { peperoncino: { category: 'verdura' } } });
		expect(
			wizard.redirectTarget('new_ingredients', choices, { number: '1', field: 'cost' })
		).toBeUndefined();
		expect(
			wizard.redirectTarget('new_ingredients', choices, { number: '2', field: 'category' })
		).toBe('/aggiungi/ricetta/new_ingredients');
		wizard.move(upToSteps);
		expect(wizard.redirectTarget('new_ingredients', choices, { number: '1', field: 'cost' })).toBe(
			'/aggiungi/ricetta/new_ingredients'
		);
		expect(wizard.redirectTarget('new_ingredients', choices)).toBeUndefined();
		expect(wizard.redirectTarget('riepilogo', choices)).toBe('/aggiungi/ricetta/new_ingredients');
	});
});

describe('edit state of an ingredient', () => {
	const slot = 'ricettario:modifica:ingrediente:pesto';
	const draft = { name: 'Pesto', cost: 'low', months: [6, 7], allergens: ['milk', 'nuts'] };
	const start = { id: 'pesto', version: 1, draft };

	it('takes months and allergens in any order as the stored ones, not the origins', () => {
		const items = new Map<string, string>();
		const stored = { ...start, draft: { ...draft, origin: ['IT', 'FR'] } };
		const wizard = new EditState('ingredient', stored, fakeStorage(items));
		wizard.move({ ...stored.draft, months: [7, 6], allergens: ['nuts', 'milk'] });
		expect(items.size).toBe(0);
		wizard.move({ ...stored.draft, origin: ['FR', 'IT'] });
		expect(items.has(slot)).toBe(true);
	});

	it('is restored, apart from adding and from the recipe with the same id', () => {
		const items = new Map<string, string>();
		const storage = fakeStorage(items);
		new WizardState('ingredient', storage).move({ name: 'Nuovo' });
		new EditState('recipe', { id: 'pesto', version: 1, draft: {} }, storage).move({ title: 'P' });
		new EditState('ingredient', start, storage).move({ ...draft, cost: 'high' });
		const again = new EditState('ingredient', start, storage);
		again.restore();
		expect(again).toMatchObject({ draft: { cost: 'high' }, restored: true });
		again.discard();
		expect([...items.keys()]).toEqual([
			'ricettario:aggiungi:ingrediente',
			'ricettario:modifica:ricetta:pesto'
		]);
	});
});

describe('edit state', () => {
	const slot = 'ricettario:modifica:ricetta:torta';
	const line = { ingredient: 'aglio', quantity: 2 };
	const draft = {
		title: 'Torta',
		servings: 4,
		lines_grouped: false,
		steps_grouped: false,
		ingredients: [line, { ingredient: 'aglio' }],
		steps: [{ text: 'Cuoci.' }],
		new_ingredients: {}
	};
	const edit = (storage: Storage, start = {}) =>
		new EditState('recipe', { id: 'torta', version: 3, draft, ...start }, storage);
	const reopened = (storage: Storage, start = {}) => {
		const again = edit(storage, start);
		again.restore();
		return again;
	};

	it('starts from the stored recipe, with nothing in the storage', () => {
		const items = new Map<string, string>();
		const wizard = reopened(fakeStorage(items));
		expect(wizard.draft).toEqual(draft);
		expect(wizard).toMatchObject({ version: 3, changed: false, restored: false });
		expect(items.size).toBe(0);
	});

	it('restores the changes with the version they started from, apart from adding', () => {
		const items = new Map<string, string>();
		const storage = fakeStorage(items);
		new WizardState('recipe', storage).move({ title: 'Nuova' });
		edit(storage).move({ ...draft, servings: 6 });
		expect([...items.keys()]).toEqual(['ricettario:aggiungi:ricetta', slot]);
		const again = reopened(storage, { version: 4 });
		expect(again.draft).toMatchObject({ title: 'Torta', servings: 6 });
		expect(again).toMatchObject({ version: 3, changed: true, restored: true });
		again.discard();
		expect([...items.keys()]).toEqual(['ricettario:aggiungi:ricetta']);
		expect(reopened(storage)).toMatchObject({ draft, restored: false });
		expect(edit(storage, { id: 'pasta' }).slot).toBe('ricettario:modifica:ricetta:pasta');
	});

	it('drops and removes the changes of an earlier recipe at the same address', () => {
		for (const [before, now] of [
			[3, 5_000_001],
			[5_000_002, 8_000_001]
		]) {
			const items = new Map<string, string>();
			edit(fakeStorage(items), { version: before }).move({ ...draft, servings: 6 });
			const wizard = reopened(fakeStorage(items), { version: now });
			expect(wizard.draft).toEqual(draft);
			expect(wizard).toMatchObject({ version: now, changed: false, restored: false });
			expect(items.size).toBe(0);
		}
	});

	it('restores the changes of a recipe of a series saved in the meantime', () => {
		const storage = fakeStorage();
		edit(storage, { version: 5_000_001 }).move({ ...draft, servings: 6 });
		expect(reopened(storage, { version: 5_000_002 })).toMatchObject({
			version: 5_000_001,
			restored: true
		});
	});

	it('leaves no slot when the answers are put back, whatever the order of the keys', () => {
		const items = new Map<string, string>();
		const wizard = edit(fakeStorage(items));
		wizard.move({ ...draft, servings: 6 });
		expect(items.has(slot)).toBe(true);
		const { title, new_ingredients: _, ...rest } = draft; // eslint-disable-line @typescript-eslint/no-unused-vars
		wizard.move({ ...rest, title, ingredients: [{ quantity: 2, ingredient: 'aglio' }, line] });
		expect(items.has(slot)).toBe(true);
		wizard.move({
			...rest,
			title,
			ingredients: [{ quantity: 2, ingredient: 'aglio' }, { ingredient: 'aglio' }]
		});
		expect(wizard.changed).toBe(false);
		expect(items.has(slot)).toBe(false);
	});

	it('starts again from the stored version when the kept changes are already in the recipe', () => {
		const items = new Map<string, string>();
		edit(fakeStorage(items), { version: 2, draft: { ...draft, servings: 2 } }).move(draft);
		expect(reopened(fakeStorage(items))).toMatchObject({ version: 3, restored: false });
		expect(items.size).toBe(0);
	});

	it.each([
		'{',
		'null',
		JSON.stringify({ v: 1, draft: { title: 'Altra' } }),
		JSON.stringify({ v: 1, version: 'x', draft: { title: 'Altra' } }),
		JSON.stringify({ v: 1, version: 0, draft: { title: 'Altra' } }),
		JSON.stringify({ v: 2, version: 3, draft: { title: 'Altra' } }),
		JSON.stringify({ v: 1, version: 3, draft: 'Altra' })
	])('ignores the damaged slot %s', (text) => {
		const wizard = reopened(fakeStorage(new Map([[slot, text]])));
		expect(wizard.draft).toEqual(draft);
		expect(wizard).toMatchObject({ version: 3, changed: false, restored: false });
	});

	it('keeps working when the storage is not available', () => {
		const wizard = reopened({} as Storage);
		wizard.move({ ...draft, servings: 6 });
		expect(wizard.changed).toBe(true);
	});

	it('opens every screen, and replaces only what the draft does not have', () => {
		const wizard = edit(fakeStorage());
		wizard.move({ ...draft, lines_grouped: true });
		const at = (step: string, number?: string, field = '') =>
			wizard.redirectTarget(step, noChoices, number ? { number, field } : undefined);
		expect(at('riepilogo')).toBeUndefined();
		expect(at('steps')).toBeUndefined();
		expect(at('ingredients', '9', 'quantity')).toBe('/modifica/ricetta/torta/ingredients');
		expect(at('new_ingredients')).toBe('/modifica/ricetta/torta/riepilogo');
		expect(at('new_ingredients', '1', 'cost')).toBe('/modifica/ricetta/torta/riepilogo');
		// The group is missing: the fields of the line are open all the same.
		for (const field of ['ingredient', 'quantity', 'unit', 'group'])
			expect(at('ingredients', '1', field), field).toBeUndefined();
		// The second line has no quantity, so no unit; the third is new, and starts from its first field.
		expect(at('ingredients', '2', 'unit')).toBe('/modifica/ricetta/torta/ingredients');
		expect(at('steps', '2', 'text')).toBeUndefined();
		expect(at('ingredients', '3', 'note')).toBe('/modifica/ricetta/torta/ingredients');
	});
});
