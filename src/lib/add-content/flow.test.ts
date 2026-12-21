import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import { ingredientFields, recipeFields } from './fields.ts';
import {
	entryReachable,
	entryScreen,
	entryStep,
	firstOpen,
	flowOf,
	isDone,
	nextScreen,
	previousScreen,
	reachable,
	screenById
} from './flow.ts';
import type { Draft } from './flow.ts';

const noChoices: Choices = { courses: [], categories: [], units: [], tools: [], ingredients: [] };
const choices: Choices = { ...noChoices, categories: [{ id: 'verdura', name: 'Verdura' }] };
const ingredient = flowOf('ingredient');
const screen = (id: string) => screenById(ingredient, id)!;

describe('flow', () => {
	it('has the screens of the ingredient, the summary last', () => {
		expect(ingredient.screens.map((s) => s.id)).toEqual([
			'name',
			'category',
			'cost',
			'diet',
			'description',
			'months',
			'origin',
			'allergens',
			'riepilogo'
		]);
		expect(ingredient.screens.map((s) => s.type)).toEqual([...Array(8).fill('field'), 'summary']);
	});

	it('has the screens of the recipe, a groups and a list screen for each list', () => {
		const recipe = flowOf('recipe');
		expect(recipe.screens.map((s) => s.type)).toEqual([
			...Array(11).fill('field'),
			'groups',
			'list',
			'groups',
			'list',
			'summary'
		]);
		expect(recipe.screens.map((s) => s.id)).toEqual([
			'title',
			'index_title',
			'description',
			'servings',
			'prep_minutes',
			'cook_minutes',
			'difficulty',
			'course',
			'source',
			'notes',
			'tools',
			'lines_grouped',
			'ingredients',
			'steps_grouped',
			'steps',
			'riepilogo'
		]);
	});

	it('uses the very catalogue entries', () => {
		for (const [kind, fields] of [
			['recipe', recipeFields],
			['ingredient', ingredientFields]
		] as const)
			for (const s of flowOf(kind).screens)
				if (s.type === 'field' || s.type === 'list')
					expect(s.field).toBe(fields.find((f) => f.key === s.id));
	});

	it('moves next and previous, undefined at the ends', () => {
		expect(
			['name', 'allergens', 'riepilogo'].map((id) => nextScreen(ingredient, screen(id))?.id)
		).toEqual(['category', 'riepilogo', undefined]);
		expect(
			['name', 'allergens', 'riepilogo'].map((id) => previousScreen(ingredient, screen(id))?.id)
		).toEqual([undefined, 'origin', 'allergens']);
	});

	it('finds the reachable screens and the first open one', () => {
		const open = (d: Draft) => firstOpen(ingredient, d, choices).id;
		const reach = (d: Draft) =>
			ingredient.screens.filter((s) => reachable(ingredient, s, d, choices)).map((s) => s.id);
		const partial = { name: 'Aglio', category: 'verdura' };
		const complete = { ...partial, cost: 'low', diet: 'vegan' };
		expect([{}, partial, complete].map(open)).toEqual(['name', 'cost', 'riepilogo']);
		expect(reach({})).toEqual(['name']);
		expect(reach(partial)).toEqual(['name', 'category', 'cost']);
		expect(reach(complete)).toEqual(ingredient.screens.map((s) => s.id));
	});

	it('is not done with a value outside the choices', () => {
		const draft = { name: 'Pollo', category: 'carne' };
		expect(isDone(screen('category'), draft, choices)).toBe(false);
		expect(firstOpen(ingredient, draft, choices).id).toBe('category');
		expect(isDone(screen('riepilogo'), {}, noChoices)).toBe(true);
		expect(isDone(screen('description'), {}, noChoices)).toBe(true);
	});
});

describe('lists in the flow', () => {
	const recipe = flowOf('recipe');
	const at = (id: string) => screenById(recipe, id)!;
	const withFarina: Choices = {
		...noChoices,
		courses: [{ id: 'primo', name: 'Primo' }],
		ingredients: [
			{ id: 'farina', name: 'Farina' },
			{ id: 'aglio', name: 'Aglio' }
		]
	};
	const upToTools = {
		title: 'Torta',
		description: 'Buona.',
		servings: 4,
		prep_minutes: 10,
		difficulty: 2,
		course: 'primo'
	};

	it('is done and reachable across the lists', () => {
		const a = upToTools;
		const b = { ...a, lines_grouped: true, ingredients: [{ ingredient: 'farina' }] };
		const c = { ...b, ingredients: [{ ingredient: 'farina', group: 'Impasto' }] };
		expect([a, b, c].map((d) => firstOpen(recipe, d, withFarina).id)).toEqual([
			'lines_grouped',
			'ingredients',
			'steps_grouped'
		]);
		expect([a, b, c].map((d) => isDone(at('ingredients'), d, withFarina))).toEqual([
			false,
			false,
			true
		]);
		expect([a, b, c].map((d) => reachable(recipe, at('steps'), d, withFarina))).toEqual([
			false,
			false,
			false
		]);
		expect(isDone(at('lines_grouped'), { lines_grouped: false })).toBe(true);
	});

	it('builds the entry screens and steps through them', () => {
		const draft = { lines_grouped: false, ingredients: [{ ingredient: 'sale' }] };
		const ingredientScreen = entryScreen('ingredients', 1, 'ingredient', draft)!;
		expect(ingredientScreen.entry).toEqual({ list: 'ingredients', number: 1 });
		expect(entryScreen('ingredients', 1, 'nope', draft)).toBeUndefined();
		const quantity = entryScreen('ingredients', 1, 'quantity', draft)!;
		expect(entryStep(recipe, quantity, draft, 'next').id).toBe('ingredients/1/note');
		const withQuantity = { ingredients: [{ ingredient: 'farina', quantity: 200 }] };
		expect(entryStep(recipe, quantity, withQuantity, 'next').id).toBe('ingredients/1/unit');
		const note = entryScreen('ingredients', 1, 'note', draft)!;
		expect(entryStep(recipe, note, draft, 'next').id).toBe('ingredients');
		expect(entryStep(recipe, ingredientScreen, draft, 'back').id).toBe('ingredients');
		const grouped = { steps_grouped: true };
		const group = entryScreen('steps', 1, 'group', grouped)!;
		expect(group.field.required).toBe(true);
		expect(entryStep(recipe, group, grouped, 'next').id).toBe('steps/1/text');
		expect(entryScreen('steps', 1, 'group', {})!.field.required).toBe(false);
	});

	it('reaches the entry addresses the draft allows', () => {
		const reach = (d: Record<string, unknown>, n: number, key: string) =>
			entryReachable(recipe, entryScreen('ingredients', n, key, d)!, d, withFarina);
		const draft = { ...upToTools, lines_grouped: false, ingredients: [{ ingredient: 'aglio' }] };
		expect(reach({}, 1, 'ingredient')).toBe(false);
		expect(reach(draft, 1, 'ingredient')).toBe(true);
		expect(reach(draft, 2, 'ingredient')).toBe(true);
		expect(reach(draft, 2, 'quantity')).toBe(false);
		expect(reach(draft, 3, 'ingredient')).toBe(false);
		expect(reach(draft, 1, 'unit')).toBe(false);
		expect(reach(draft, 1, 'note')).toBe(true);
		const withQuantity = { ...draft, ingredients: [{ ingredient: 'aglio', quantity: 2 }] };
		expect(reach(withQuantity, 1, 'unit')).toBe(true);
	});
});
