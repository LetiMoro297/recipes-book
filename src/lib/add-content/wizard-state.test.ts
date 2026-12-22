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
		const withPhotos = (storage = fakeStorage()) => {
			const wizard = new WizardState('recipe', storage);
			wizard.move(draft);
			wizard.setPhoto('photo', photo);
			wizard.setPhoto('photo:peperoncino', other);
			return wizard;
		};

		it('keeps them across screens, with no trace in the storage', () => {
			const items = new Map<string, string>();
			const wizard = withPhotos(fakeStorage(items));
			const moved = { ...draft, title: 'Crostata' };
			wizard.move(moved);
			expect(wizard.photosToSend(noChoices)).toEqual({ photo, 'photo:peperoncino': other });
			const reference = new Map<string, string>();
			new WizardState('recipe', fakeStorage(reference)).move(moved);
			expect(items).toEqual(reference);
		});

		it('replaces and removes one', () => {
			const wizard = withPhotos();
			wizard.setPhoto('photo', other);
			expect(wizard.photosToSend(noChoices).photo).toBe(other);
			wizard.setPhoto('photo');
			expect(wizard.photosToSend(noChoices)).toEqual({ 'photo:peperoncino': other });
		});

		it('does not send the photo of an ingredient no longer pending', () => {
			const wizard = withPhotos();
			wizard.move({ ...draft, ingredients: [] });
			expect(wizard.photosToSend(noChoices)).toEqual({ photo });
		});

		it('drops them after the save', () => {
			const wizard = withPhotos();
			wizard.discard();
			expect(wizard.photos).toEqual({});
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
		wizard.move({ name: 'Zenzero', category: 'verdura', cost: 'low', diet: 'vegan' });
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
