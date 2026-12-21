import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import { ingredientFields, recipeFields } from './fields.ts';
import {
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

	it('has the screens of the recipe, none for the lists', () => {
		expect(flowOf('recipe').screens.map((s) => s.id)).toEqual([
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
			'riepilogo'
		]);
	});

	it('uses the very catalogue entries', () => {
		for (const [kind, fields] of [
			['recipe', recipeFields],
			['ingredient', ingredientFields]
		] as const)
			for (const s of flowOf(kind).screens)
				if (s.type === 'field') expect(s.field).toBe(fields.find((f) => f.key === s.id));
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
