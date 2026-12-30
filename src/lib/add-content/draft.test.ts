import { describe, expect, it } from 'vitest';
import {
	addNewIngredient,
	draftId,
	emptyIngredientDraft,
	type IngredientDraft,
	emptyRecipeDraft,
	pendingIngredients
} from './draft.ts';

describe('drafts', () => {
	it('start empty and survive a JSON round trip', () => {
		const recipe = emptyRecipeDraft();
		expect(recipe).toEqual({
			ingredients: [],
			steps: [],
			lines_grouped: false,
			steps_grouped: false,
			new_ingredients: {}
		});
		expect(emptyIngredientDraft()).toEqual({});
		for (const d of [recipe, emptyIngredientDraft()]) {
			expect(JSON.parse(JSON.stringify(d))).toEqual(d);
			expect(Object.keys(d)).not.toContain('id');
			expect(Object.keys(d)).not.toContain('photo');
		}
	});

	it('have no id or photo key even when filled', () => {
		const recipe = { ...emptyRecipeDraft(), title: 'Pasta al limone' };
		expect(Object.keys(recipe).filter((k) => k === 'id' || k === 'photo')).toEqual([]);
	});

	it('get their id from the current title or name', () => {
		const recipe = { ...emptyRecipeDraft(), title: 'Pasta al limone' };
		expect(draftId(recipe)).toBe('pasta-al-limone');
		expect(draftId({ name: 'Limone' })).toBe('limone');
		recipe.title = 'Pasta al Limone verde';
		expect(draftId(recipe)).toBe('pasta-al-limone-verde');
		expect(draftId(emptyRecipeDraft())).toBe('');
	});
});

describe('new ingredients', () => {
	const recipe = () => {
		const r = emptyRecipeDraft();
		const ids = ['pasta', addNewIngredient(r, 'Peperoncino'), addNewIngredient(r, 'Aglio nero')];
		r.ingredients = [...ids, 'peperoncino'].map((ingredient) => ({ ingredient }));
		return r;
	};

	it('are pending in order of first use', () => {
		expect(pendingIngredients(recipe(), ['pasta'], [])).toEqual([
			{ id: 'peperoncino', name: 'Peperoncino' },
			{ id: 'aglio-nero', name: 'Aglio nero' }
		]);
	});

	it('stop being pending once their draft is given', () => {
		expect(pendingIngredients(recipe(), ['pasta'], [{ name: 'Peperoncino' }])).toEqual([
			{ id: 'aglio-nero', name: 'Aglio nero' }
		]);
	});

	it('with the name of an existing ingredient use it and are never pending', () => {
		const r = emptyRecipeDraft();
		expect(addNewIngredient(r, 'Pasta')).toBe('pasta');
		r.ingredients = [{ ingredient: 'pasta' }];
		expect(pendingIngredients(r, ['pasta'], [])).toEqual([]);
	});

	it('are not pending when unused, nor is an unregistered id', () => {
		const r = emptyRecipeDraft();
		addNewIngredient(r, 'Zenzero');
		r.ingredients = [{ ingredient: 'peperoncino' }];
		expect(pendingIngredients(r, [], [])).toEqual([]);
	});
});

describe('a draft with a new entry', () => {
	it('holds it in `new_entries`, as plain JSON', () => {
		const draft: IngredientDraft = {
			...emptyIngredientDraft(),
			category: 'spezie',
			new_entries: { categories: { spezie: { name: 'Spezie' } } }
		};
		expect(draft.new_entries?.categories).toEqual({ spezie: { name: 'Spezie' } });
		expect(JSON.parse(JSON.stringify(draft))).toEqual(draft);
	});
});
