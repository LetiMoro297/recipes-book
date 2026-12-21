import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import { ingredientFields, lineFields, recipeFields } from './fields.ts';
import type { Field } from './fields.ts';
import { flowOf, screenById } from './flow.ts';
import type { Screen } from './flow.ts';
import { commit, progress, readAnswer, submit, summaryRows, toInput } from './wizard.ts';

const noChoices: Choices = { courses: [], categories: [], units: [], tools: [], ingredients: [] };
const find = (fields: Field[], key: string) => fields.find((f) => f.key === key)!;
const recipe = flowOf('recipe');
const ingredient = flowOf('ingredient');
const recipeScreen = (id: string) => screenById(recipe, id) as Extract<Screen, { type: 'field' }>;

describe('readAnswer', () => {
	it('reads typed values with the core rules', () => {
		expect(readAnswer(find(recipeFields, 'servings'), '4', [])).toEqual({ value: 4 });
		expect(readAnswer(find(lineFields, 'quantity'), '0,5', [])).toEqual({ value: 0.5 });
		expect(readAnswer(find(recipeFields, 'notes'), ' ', [])).toEqual({ value: undefined });
		expect(readAnswer(find(recipeFields, 'title'), ' ', [])).toEqual({
			error: 'Questa risposta è obbligatoria.'
		});
	});

	it('refuses a choice outside the options', () => {
		const units = [
			{ value: 'g', label: 'g' },
			{ value: 'spicchio', label: 'spicchio' }
		];
		expect(readAnswer(find(lineFields, 'unit'), 'kg', units)).toEqual({
			error: '"kg" non è tra le scelte possibili.'
		});
		expect(readAnswer(find(lineFields, 'unit'), 'g', units)).toEqual({ value: 'g' });
		const origin = find(ingredientFields, 'origin');
		expect(readAnswer(origin, ['IT', 'ZZ'], origin.options!)).toEqual({
			error: '"ZZ" non è tra le scelte possibili.'
		});
		expect(readAnswer(origin, ['IT', 'FR'], origin.options!)).toEqual({ value: ['IT', 'FR'] });
		expect(readAnswer(origin, [], origin.options!)).toEqual({ value: undefined });
	});

	it('converts numeric options', () => {
		const months = find(ingredientFields, 'months');
		expect(readAnswer(months, ['3', '1'], months.options!)).toEqual({ value: [3, 1] });
		expect(toInput(months, [3, 1])).toEqual(['3', '1']);
		expect(toInput(find(recipeFields, 'servings'), 4)).toBe('4');
		expect(toInput(find(recipeFields, 'servings'), undefined)).toBe('');
	});
});

describe('submit', () => {
	it('refuses next with a wrong input, keeping the draft', () => {
		const draft = { servings: 4 };
		expect(submit(recipeScreen('servings'), draft, 'abc', noChoices, 'next')).toEqual({
			draft: { servings: 4 },
			error: 'Scrivi un numero intero, almeno 1.'
		});
		expect(draft).toEqual({ servings: 4 });
	});

	it('skips a blank optional answer and refuses a blank required one', () => {
		const draft = { cook_minutes: 20 };
		expect(submit(recipeScreen('cook_minutes'), draft, '', noChoices, 'next')).toEqual({
			draft: {}
		});
		expect(draft).toEqual({ cook_minutes: 20 });
		expect(submit(recipeScreen('course'), {}, '', noChoices, 'next').error).toBe(
			'Questa risposta è obbligatoria.'
		);
	});

	it('goes back keeping a valid answer and dropping a wrong one', () => {
		const first = submit(recipeScreen('servings'), { servings: 4 }, '6', noChoices, 'back');
		expect(first).toEqual({ draft: { servings: 6 } });
		expect(submit(recipeScreen('servings'), first.draft, 'abc', noChoices, 'back')).toEqual({
			draft: { servings: 6 }
		});
	});

	it('checks a choice against the source options', () => {
		const choices = { ...noChoices, courses: [{ id: 'primo', name: 'Primo' }] };
		expect(submit(recipeScreen('course'), {}, 'primo', choices, 'next')).toEqual({
			draft: { course: 'primo' }
		});
		expect(submit(recipeScreen('course'), {}, 'dolce', choices, 'next').error).toBe(
			'"dolce" non è tra le scelte possibili.'
		);
	});

	it('commits without mutating', () => {
		const draft = { title: 'Torta' };
		expect(commit(draft, find(recipeFields, 'servings'), 2)).toEqual({
			title: 'Torta',
			servings: 2
		});
		expect(commit(draft, find(recipeFields, 'title'), undefined)).toEqual({});
		expect(draft).toEqual({ title: 'Torta' });
	});
});

describe('summary and progress', () => {
	it('writes the rows in Italian', () => {
		const choices = { ...noChoices, categories: [{ id: 'verdura', name: 'Verdura' }] };
		const rows = summaryRows(
			ingredient,
			{ name: 'Aglio', category: 'verdura', cost: 'low', diet: 'vegan' },
			choices
		);
		expect(rows.map((r) => [r.label, r.text])).toEqual([
			['Nome?', 'Aglio'],
			['Categoria?', 'Verdura'],
			['Costo?', 'Costo basso'],
			['Dieta?', 'Vegano'],
			['Descrizione?', '—'],
			['Mesi di stagione?', '—'],
			['Paesi di origine?', '—'],
			['Allergeni?', '—']
		]);
		expect(rows.map((r) => r.screen.id)).toEqual(ingredient.screens.slice(0, 8).map((s) => s.id));
	});

	it('counts the question screens only', () => {
		const at = (flow: typeof recipe, id: string) => progress(flow, screenById(flow, id)!);
		expect(at(ingredient, 'name')).toEqual({ index: 1, total: 8 });
		expect(at(ingredient, 'allergens')).toEqual({ index: 8, total: 8 });
		expect(at(recipe, 'tools')).toEqual({ index: 11, total: 11 });
	});
});
