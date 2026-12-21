import { describe, expect, it } from 'vitest';
import { choicesOf } from './choices.ts';
import type { Choices } from './choices.ts';
import { ingredientFields, lineFields, recipeFields } from './fields.ts';

const choices: Choices = {
	courses: [{ id: 'primo', name: 'Primo' }],
	categories: [{ id: 'frutta', name: 'Frutta' }],
	units: [
		{ id: 'cucchiaio', name: 'cucchiaio', plural: 'cucchiai' },
		{ id: 'g', name: 'g' }
	],
	tools: [{ id: 'forno', name: 'Forno' }],
	ingredients: [{ id: 'aglio', name: 'Aglio' }]
};
const at = (fields: typeof recipeFields, key: string) => fields.find((f) => f.key === key)!;

describe('choicesOf', () => {
	it('gives the options of a source', () => {
		expect(choicesOf(at(recipeFields, 'course'), choices)).toEqual([
			{ value: 'primo', label: 'Primo' }
		]);
		expect(choicesOf(at(recipeFields, 'tools'), choices)).toEqual([
			{ value: 'forno', label: 'Forno' }
		]);
		expect(choicesOf(at(ingredientFields, 'category'), choices)).toEqual([
			{ value: 'frutta', label: 'Frutta' }
		]);
		expect(choicesOf(at(lineFields, 'ingredient'), choices)).toEqual([
			{ value: 'aglio', label: 'Aglio' }
		]);
	});

	it('keeps the plural of a unit', () => {
		expect(choicesOf(at(lineFields, 'unit'), choices)).toEqual([
			{ value: 'cucchiaio', label: 'cucchiaio', plural: 'cucchiai' },
			{ value: 'g', label: 'g' }
		]);
	});

	it('gives the fixed options', () => {
		const cost = at(ingredientFields, 'cost');
		expect(choicesOf(cost, choices)).toBe(cost.options);
	});
});
