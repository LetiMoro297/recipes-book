import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import { createdFields, createdProblem, ingredientDraftOf, setCreatedValue } from './created.ts';
import type { Draft } from './flow.ts';
import { pruneNewIngredients } from './lists.ts';

const noChoices: Choices = { courses: [], categories: [], units: [], tools: [], ingredients: [] };
const choices: Choices = { ...noChoices, categories: [{ id: 'verdura', name: 'Verdura' }] };
const described = { category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none'] };
const draft: Draft = {
	new_ingredients: { peperoncino: 'Peperoncino' },
	ingredient_drafts: { peperoncino: described }
};

describe('created ingredients', () => {
	it('asks the catalogue questions without the name', () => {
		expect(createdFields.map((f) => f.key)).toEqual([
			'category',
			'cost',
			'diet',
			'description',
			'months',
			'origin',
			'allergens'
		]);
	});

	it('reports the first field missing or wrong', () => {
		expect(createdProblem(draft, 'peperoncino', choices)).toBeUndefined();
		const noCategory = { ingredient_drafts: { peperoncino: { cost: 'low', diet: 'vegan' } } };
		const missing = createdProblem(noCategory, 'peperoncino', choices);
		expect(missing?.field.key).toBe('category');
		expect(missing?.error).toBe('Questa risposta è obbligatoria.');
		const wrong = { ingredient_drafts: { peperoncino: { ...described, category: 'carne' } } };
		expect(createdProblem(wrong, 'peperoncino', choices)?.error).toBe(
			'"carne" non è tra le scelte possibili.'
		);
		expect(createdProblem(wrong, 'peperoncino')).toBeUndefined();
		expect(createdProblem({}, 'peperoncino', choices)?.field.key).toBe('category');
	});

	it('sets and removes answers without mutating the draft', () => {
		const before = structuredClone(draft);
		const next = setCreatedValue(draft, 'peperoncino', 'description', 'Piccante.');
		expect(next.ingredient_drafts).toEqual({
			peperoncino: { ...described, description: 'Piccante.' }
		});
		const back = setCreatedValue(next, 'peperoncino', 'description', undefined);
		expect(back.ingredient_drafts).toEqual({ peperoncino: described });
		expect(draft).toEqual(before);
	});

	it('removes an empty id, and the drafts when none is left', () => {
		const one = { ingredient_drafts: { peperoncino: { category: 'verdura' } } };
		expect(setCreatedValue(one, 'peperoncino', 'category', undefined)).toEqual({});
		const two = { ingredient_drafts: { peperoncino: described, zenzero: { diet: 'none' } } };
		expect(setCreatedValue(two, 'zenzero', 'diet', undefined).ingredient_drafts).toEqual({
			peperoncino: described
		});
	});

	it('gives the core draft of an id with its name', () => {
		expect(ingredientDraftOf(draft, 'peperoncino')).toEqual({ ...described, name: 'Peperoncino' });
	});

	it('prunes the answers of a registration that no line uses', () => {
		const used = {
			ingredients: [{ ingredient: 'aglio' }],
			new_ingredients: { peperoncino: 'Peperoncino' },
			ingredient_drafts: { peperoncino: described }
		};
		expect(pruneNewIngredients(used)).toEqual({ ingredients: [{ ingredient: 'aglio' }] });
		const kept = { ...used, ingredients: [{ ingredient: 'peperoncino' }] };
		expect(pruneNewIngredients(kept)).toEqual(kept);
	});
});
