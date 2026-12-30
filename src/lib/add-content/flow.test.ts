import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import { ingredientFields, recipeFields } from './fields.ts';
import {
	entryPath,
	entryReachable,
	entryScreen,
	entryStep,
	firstOpen,
	flowOf,
	isDone,
	nextScreen,
	previousScreen,
	reachable,
	screenAfter,
	screenById,
	screenPath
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
			...Array(12).fill('field'),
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
			'link',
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
		const complete = { ...partial, cost: 'low', diet: 'vegan', allergens: ['none'] };
		expect([{}, partial, complete].map(open)).toEqual(['name', 'cost', 'riepilogo']);
		// A draft stored before allergens were required.
		const before = { ...partial, cost: 'low', diet: 'vegan' };
		expect(open(before)).toBe('allergens');
		expect(reach(before)).not.toContain('riepilogo');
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

describe('new ingredients in the flow', () => {
	const courses: Choices = { ...noChoices, courses: [{ id: 'dolce', name: 'Dolce' }] };
	const withNew: Choices = { ...courses, categories: [{ id: 'verdura', name: 'Verdura' }] };
	const upToSteps: Draft = {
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
	const described = {
		category: 'verdura',
		cost: 'low',
		diet: 'vegan',
		allergens: ['none']
	};
	const hub = (d: Draft) => flowOf('recipe', d);

	it('has the hub before the summary only while a pending ingredient is left', () => {
		const ids = (d: Draft) => hub(d).screens.map((s) => s.id);
		const line = { ingredients: [{ ingredient: 'peperoncino' }] };
		expect(ids({ ...line, new_ingredients: { peperoncino: 'Peperoncino' } }).slice(-3)).toEqual([
			'steps',
			'new_ingredients',
			'riepilogo'
		]);
		expect(ids({ ...line, new_ingredients: { peperoncino: 'Peperoncino' } })).toHaveLength(18);
		expect(ids({ ...line, new_ingredients: {} })).toHaveLength(17);
		const unused = {
			ingredients: [{ ingredient: 'aglio' }],
			new_ingredients: { peperoncino: 'Peperoncino' }
		};
		expect(ids(unused)).toHaveLength(17);
		expect(ids({})).toHaveLength(17);
	});

	it('waits for the new ingredients before the summary', () => {
		const flow = hub(upToSteps);
		const riepilogo = screenById(flow, 'riepilogo')!;
		expect(firstOpen(flow, upToSteps, withNew).id).toBe('new_ingredients');
		expect(reachable(flow, riepilogo, upToSteps, withNew)).toBe(false);
		const complete = { ...upToSteps, ingredient_drafts: { peperoncino: described } };
		expect(firstOpen(flow, complete, withNew).id).toBe('riepilogo');
		expect(reachable(flow, riepilogo, complete, withNew)).toBe(true);
	});

	it('is done when every pending ingredient is described', () => {
		const hubScreen = screenById(hub(upToSteps), 'new_ingredients')!;
		expect(isDone(hubScreen, upToSteps, withNew)).toBe(false);
		const incomplete = {
			...upToSteps,
			ingredient_drafts: { peperoncino: { category: 'verdura' } }
		};
		expect(isDone(hubScreen, incomplete, withNew)).toBe(false);
		expect(
			isDone(hubScreen, { ...upToSteps, ingredient_drafts: { peperoncino: described } }, withNew)
		).toBe(true);
	});

	it('reaches the entry addresses of a new ingredient', () => {
		const d = { ...upToSteps, ingredient_drafts: { peperoncino: { category: 'verdura' } } };
		const flow = hub(d);
		const reach = (n: number, key: string) =>
			entryReachable(flow, entryScreen('new_ingredients', n, key, d)!, d, withNew);
		expect(reach(1, 'cost')).toBe(true);
		expect(reach(2, 'category')).toBe(false);
		expect(reach(1, 'diet')).toBe(false);
		const empty = { ...upToSteps };
		expect(
			entryReachable(flow, entryScreen('new_ingredients', 1, 'cost', empty)!, empty, withNew)
		).toBe(false);
	});

	it('steps through the answers of a new ingredient and back to the hub', () => {
		const flow = hub(upToSteps);
		const first = entryScreen('new_ingredients', 1, 'category', upToSteps)!;
		expect(entryStep(flow, first, upToSteps, 'next').id).toBe('new_ingredients/1/cost');
		const last = entryScreen('new_ingredients', 1, 'allergens', upToSteps)!;
		expect(entryStep(flow, last, upToSteps, 'next').id).toBe('new_ingredients');
		expect(entryStep(flow, first, upToSteps, 'back').id).toBe('new_ingredients');
	});
});

describe('editing', () => {
	const all: Choices = {
		...choices,
		courses: [{ id: 'primo', name: 'Primo' }],
		ingredients: [{ id: 'aglio', name: 'Aglio' }]
	};
	const torta: Draft = {
		title: 'Torta',
		description: 'Buona.',
		servings: 4,
		prep_minutes: 10,
		difficulty: 2,
		course: 'primo',
		lines_grouped: false,
		steps_grouped: false,
		ingredients: [{ ingredient: 'aglio' }],
		steps: [{ text: 'Cuoci.' }]
	};
	const edit = (draft: Draft) => flowOf('recipe', draft, { id: 'torta' });
	const after = (from: string, draft: Draft, direction: 'next' | 'back' = 'next') => {
		const flow = edit(draft);
		return screenAfter(flow, screenById(flow, from)!, draft, all, direction)?.id;
	};

	it('gives the addresses of the mode', () => {
		expect(screenPath(flowOf('recipe'), 'title')).toBe('/aggiungi/ricetta/title');
		expect(entryPath(flowOf('recipe'), 'steps', 1, 'text')).toBe('/aggiungi/ricetta/steps/1/text');
		expect(screenPath(edit({}), 'title')).toBe('/modifica/ricetta/torta/title');
		expect(entryPath(edit({}), 'steps', 1, 'text')).toBe('/modifica/ricetta/torta/steps/1/text');
	});

	it('returns to the summary from a complete recipe, and goes to the neighbours when adding', () => {
		expect(after('servings', { ...torta, servings: 6 })).toBe('riepilogo');
		expect(after('servings', torta, 'back')).toBe('riepilogo');
		const flow = flowOf('recipe', torta);
		const servings = screenById(flow, 'servings')!;
		expect(screenAfter(flow, servings, torta, all, 'next')?.id).toBe('prep_minutes');
		expect(screenAfter(flow, servings, torta, all, 'back')?.id).toBe('description');
	});

	it('goes to the first screen not done', () => {
		expect(after('lines_grouped', { ...torta, lines_grouped: true })).toBe('ingredients');
		const added = {
			...torta,
			ingredients: [{ ingredient: 'peperoncino' }],
			new_ingredients: { peperoncino: 'Peperoncino' }
		};
		expect(after('ingredients', added)).toBe('new_ingredients');
		const described = {
			...added,
			ingredient_drafts: {
				peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none'] }
			}
		};
		expect(after('new_ingredients', described)).toBe('riepilogo');
	});
});
