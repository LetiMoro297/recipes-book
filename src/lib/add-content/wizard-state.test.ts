import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import { WizardState } from './wizard-state.svelte.ts';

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
