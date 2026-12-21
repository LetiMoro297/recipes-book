import { describe, expect, it } from 'vitest';
import { discardDraft, hasDraft, loadDraft, resumePath, saveDraft } from './draft-store.ts';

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
		saveDraft(storage, 'recipe', { title: 'Torta', servings: 6 });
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
		expect(load('{"v":1,"draft":{"title":5,"tools":[1],"ingredients":[]}}')).toEqual({});
		expect(loadDraft(fakeStorage(), 'recipe')).toEqual({});
	});

	it('checks the fixed options of an ingredient', () => {
		const storage = fakeStorage();
		saveDraft(storage, 'ingredient', {
			cost: 'free',
			diet: 'vegan',
			months: [1, 13],
			origin: ['IT']
		});
		expect(loadDraft(storage, 'ingredient')).toEqual({ diet: 'vegan', origin: ['IT'] });
	});

	it('never throws with a storage that throws', () => {
		expect(loadDraft(throwing, 'recipe')).toEqual({});
		expect(() => saveDraft(throwing, 'recipe', { title: 'Torta' })).not.toThrow();
		expect(() => discardDraft(throwing, 'recipe')).not.toThrow();
		expect(hasDraft(throwing, 'recipe')).toBe(false);
	});

	it('resumes a stored draft at its first open screen', () => {
		const storage = fakeStorage();
		expect(resumePath(storage, 'recipe')).toBeUndefined();
		saveDraft(storage, 'recipe', { title: 'Torta', description: 'Buona.', servings: 6 });
		expect(resumePath(storage, 'recipe')).toBe('/aggiungi/ricetta/prep_minutes');
	});
});
