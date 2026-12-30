import { describe, expect, it } from 'vitest';
import {
	discardDraft,
	discardEdit,
	draftKey,
	editKey,
	hasDraft,
	loadDraft,
	resumePath,
	saveSlot
} from './draft-store.ts';

/** A `Storage` over a map. */
const fakeStorage = (items = new Map<string, string>()) =>
	({
		getItem: (k: string) => items.get(k) ?? null,
		setItem: (k: string, v: string) => void items.set(k, v),
		removeItem: (k: string) => void items.delete(k),
		items
	}) as unknown as Storage & { items: Map<string, string> };

const throwing = {
	getItem: () => {
		throw new Error('denied');
	},
	setItem: () => {
		throw new Error('full');
	},
	removeItem: () => {
		throw new Error('denied');
	}
} as unknown as Storage;

describe('draft store', () => {
	it('round-trips a draft in the slot of its kind', () => {
		const storage = fakeStorage();
		saveSlot(storage, draftKey('recipe'), { draft: { title: 'Torta', servings: 6 } });
		expect(loadDraft(storage, 'recipe')).toEqual({ title: 'Torta', servings: 6 });
		expect(hasDraft(storage, 'recipe')).toBe(true);
		expect(hasDraft(storage, 'ingredient')).toBe(false);
		expect([...storage.items.keys()]).toEqual(['ricettario:aggiungi:ricetta']);
		discardDraft(storage, 'recipe');
		expect(hasDraft(storage, 'recipe')).toBe(false);
	});

	it('keeps only the valid answers of a damaged slot', () => {
		const load = (text: string) =>
			loadDraft(fakeStorage(new Map([['ricettario:aggiungi:ricetta', text]])), 'recipe');
		expect(load('{')).toEqual({});
		expect(load('{"v":2,"draft":{}}')).toEqual({});
		expect(
			load('{"v":1,"draft":{"servings":"x","title":"Torta","extra":1,"prep_minutes":-1}}')
		).toEqual({ title: 'Torta' });
		expect(load('{"v":1,"draft":{"title":"Torta","servings":150}}')).toEqual({ title: 'Torta' });
		expect(load('{"v":1,"draft":{"title":5,"tools":[1],"ingredients":[]}}')).toEqual({});
		expect(loadDraft(fakeStorage(), 'recipe')).toEqual({});
	});

	it('keeps only the valid parts of damaged lists', () => {
		const storage = fakeStorage();
		saveSlot(storage, draftKey('recipe'), {
			draft: {
				lines_grouped: 'yes',
				steps_grouped: true,
				ingredients: [
					{ ingredient: 'aglio', quantity: 2, unit: 'spicchio' },
					{ quantity: -1 },
					{ unit: 'g' },
					7,
					{ ingredient: 'sale', extra: 1 }
				],
				steps: [{ text: 'Mescola.' }, {}],
				new_ingredients: { peperoncino: 'Peperoncino', altro: 'Sale', x: 3 }
			}
		});
		expect(loadDraft(storage, 'recipe')).toEqual({
			steps_grouped: true,
			ingredients: [{ ingredient: 'aglio', quantity: 2, unit: 'spicchio' }, { ingredient: 'sale' }],
			steps: [{ text: 'Mescola.' }],
			new_ingredients: { peperoncino: 'Peperoncino' }
		});
	});

	it('refuses hostile list values', () => {
		const load = (draft: unknown) => {
			const storage = fakeStorage();
			saveSlot(storage, draftKey('recipe'), { draft: draft as Record<string, unknown> });
			return loadDraft(storage, 'recipe');
		};
		expect(load({ ingredients: 'x', steps: { 0: { text: 'a' } }, new_ingredients: [] })).toEqual(
			{}
		);
		expect(
			load({
				ingredients: [
					null,
					[],
					{ ingredient: 3, quantity: '2', note: ['a'] },
					{ quantity: Infinity }
				],
				steps: [{ text: 5, group: null }],
				new_ingredients: null
			})
		).toEqual({});
		expect(load({ ingredients: [{ quantity: 1e300 }] })).toEqual({
			ingredients: [{ quantity: 1e300 }]
		});
	});

	it('round-trips the lists of a recipe', () => {
		const storage = fakeStorage();
		const draft = {
			title: 'Torta',
			lines_grouped: true,
			steps_grouped: false,
			ingredients: [
				{ ingredient: 'farina', quantity: 200, unit: 'g', group: 'Impasto' },
				{ ingredient: 'peperoncino', group: 'Crema' }
			],
			steps: [{ text: 'Mescola.' }, { text: 'Inforna.' }],
			new_ingredients: { peperoncino: 'Peperoncino' }
		};
		saveSlot(storage, draftKey('recipe'), { draft });
		expect(loadDraft(storage, 'recipe')).toEqual(draft);
	});

	it('checks the fixed options of an ingredient', () => {
		const storage = fakeStorage();
		saveSlot(storage, draftKey('ingredient'), {
			draft: {
				cost: 'free',
				diet: 'vegan',
				months: [1, 13],
				origin: ['IT']
			}
		});
		expect(loadDraft(storage, 'ingredient')).toEqual({ diet: 'vegan', origin: ['IT'] });
	});

	it('never throws with a storage that throws', () => {
		expect(loadDraft(throwing, 'recipe')).toEqual({});
		expect(() =>
			saveSlot(throwing, draftKey('recipe'), { draft: { title: 'Torta' } })
		).not.toThrow();
		expect(() => discardDraft(throwing, 'recipe')).not.toThrow();
		expect(hasDraft(throwing, 'recipe')).toBe(false);
	});

	it('removes the unsaved changes of one item only', () => {
		const storage = fakeStorage();
		for (const slot of [editKey('recipe', 'torta'), editKey('recipe', 'pasta'), draftKey('recipe')])
			saveSlot(storage, slot, { draft: { title: 'Torta' } });
		discardEdit(storage, 'recipe', 'torta');
		expect([...storage.items.keys()]).toEqual([editKey('recipe', 'pasta'), draftKey('recipe')]);
	});

	it('resumes a stored draft at its first open screen', () => {
		const storage = fakeStorage();
		expect(resumePath(storage, 'recipe')).toBeUndefined();
		saveSlot(storage, draftKey('recipe'), {
			draft: { title: 'Torta', description: 'Buona.', servings: 6 }
		});
		expect(resumePath(storage, 'recipe')).toBe('/aggiungi/ricetta/prep_minutes');
	});

	it('keeps the answers of a registered new ingredient only', () => {
		const storage = fakeStorage();
		const stored = {
			v: 1,
			draft: {
				new_ingredients: { peperoncino: 'Peperoncino' },
				ingredient_drafts: {
					peperoncino: {
						category: 'verdura',
						cost: 'free',
						diet: 'vegan',
						extra: 1,
						name: 'Altro'
					},
					aglio: { category: 'verdura' },
					x: 3
				}
			}
		};
		storage.setItem('ricettario:aggiungi:ricetta', JSON.stringify(stored));
		expect(loadDraft(storage, 'recipe').ingredient_drafts).toEqual({
			peperoncino: { category: 'verdura', diet: 'vegan' }
		});
	});

	it('drops what is over the limits', () => {
		const storage = fakeStorage();
		const steps = [
			...Array.from({ length: 101 }, () => ({ text: 'x' })),
			{ text: 'y'.repeat(5001) }
		];
		storage.setItem('ricettario:aggiungi:ricetta', JSON.stringify({ v: 1, draft: { steps } }));
		const loaded = loadDraft(storage, 'recipe').steps as { text: string }[];
		expect(loaded).toHaveLength(100);
		expect(loaded.some((s) => s.text.length > 5000)).toBe(false);
	});

	it('restores a draft with lists and a new ingredient as it was saved', () => {
		const storage = fakeStorage();
		const draft = {
			lines_grouped: true,
			steps_grouped: false,
			ingredients: [
				{ ingredient: 'farina', quantity: 200, unit: 'g', group: 'Impasto' },
				{ ingredient: 'peperoncino', group: 'Crema' }
			],
			steps: [{ text: 'Mescola.' }, { text: 'Inforna.' }],
			new_ingredients: { peperoncino: 'Peperoncino' },
			ingredient_drafts: { peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan' } }
		};
		saveSlot(storage, draftKey('recipe'), { draft });
		expect(loadDraft(storage, 'recipe')).toEqual(draft);
	});
});
