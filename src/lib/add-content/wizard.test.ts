import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import { ingredientFields, lineFields, recipeFields } from './fields.ts';
import type { Field } from './fields.ts';
import { entryScreen, entryStep, flowOf, screenById } from './flow.ts';
import type { Draft, Screen } from './flow.ts';
import { pendingOf } from './lists.ts';
import {
	commit,
	inputOf,
	progress,
	readAnswer,
	readInput,
	submit,
	submitGroups,
	summaryRows,
	toInput
} from './wizard.ts';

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
		expect(at(recipe, 'tools')).toEqual({ index: 12, total: 16 });
		expect(at(recipe, 'ingredients')).toEqual({ index: 14, total: 16 });
		expect(at(recipe, 'steps')).toEqual({ index: 16, total: 16 });
	});

	it('writes the groups answers in flow order', () => {
		const rows = summaryRows(recipe, { lines_grouped: false }, noChoices);
		expect(rows.slice(11).map((r) => [r.label, r.text ?? r.entries.length])).toEqual([
			['Strumenti?', '—'],
			['Vuoi dividere gli ingredienti in gruppi?', 'No'],
			['Ingredienti?', 0],
			['Vuoi dividere i passaggi in gruppi?', '—'],
			['Passaggi?', 0]
		]);
		expect(rows.map((r) => r.screen.id)).toContain('lines_grouped');
	});

	it('writes the entries of the lists', () => {
		const choices = {
			...noChoices,
			units: [
				{ id: 'g', name: 'g' },
				{ id: 'spicchio', name: 'spicchio', plural: 'spicchi' }
			],
			ingredients: [
				{ id: 'farina', name: 'Farina' },
				{ id: 'aglio', name: 'Aglio' }
			]
		};
		const draft = {
			ingredients: [
				{ ingredient: 'farina', quantity: 200, unit: 'g', note: 'setacciata' },
				{ ingredient: 'aglio', quantity: 2, unit: 'spicchio' },
				{ ingredient: 'aglio', quantity: 1, unit: 'spicchio' },
				{ ingredient: 'peperoncino', quantity: 0.5 }
			],
			new_ingredients: { peperoncino: 'Peperoncino' },
			steps_grouped: true,
			steps: [{ group: 'Impasto', text: 'Mescola.' }]
		};
		const lists = summaryRows(recipe, draft, choices).filter((r) => r.entries);
		const [lines, steps] = lists.map((r) => r.entries ?? []);
		expect(lines.map((e) => [e.text, e.isNew])).toEqual([
			['200 g Farina, setacciata', false],
			['2 spicchi Aglio', false],
			['1 spicchio Aglio', false],
			['0,5 Peperoncino', true]
		]);
		expect(lines[0].screen.id).toBe('ingredients/1/ingredient');
		expect(steps).toMatchObject([
			{ number: 1, group: 'Impasto', text: 'Mescola.', screen: { id: 'steps/1/group' } }
		]);
	});
});

describe('entries', () => {
	const choices = {
		...noChoices,
		units: [{ id: 'spicchio', name: 'spicchio', plural: 'spicchi' }],
		ingredients: [{ id: 'aglio', name: 'Aglio' }]
	};
	const at = (n: number, key: string, draft = {}) =>
		entryScreen(n > 0 ? 'ingredients' : 'steps', Math.abs(n), key, draft)!;

	it('writes a line field by field, stepping through its fields', () => {
		let draft: Draft = { lines_grouped: false };
		const steps: string[] = [];
		for (const [key, input] of [
			['ingredient', 'aglio'],
			['quantity', '2'],
			['unit', 'spicchio'],
			['note', ' ']
		]) {
			const screen = at(1, key, draft);
			const result = submit(screen, draft, input, choices, 'next');
			expect(result.error).toBeUndefined();
			draft = result.draft;
			steps.push(entryStep(recipe, screen, draft, 'next').id);
		}
		expect(draft.ingredients).toEqual([{ ingredient: 'aglio', quantity: 2, unit: 'spicchio' }]);
		expect(steps).toEqual([
			'ingredients/1/quantity',
			'ingredients/1/unit',
			'ingredients/1/note',
			'ingredients'
		]);
	});

	it('goes back keeping a valid answer, and abandons a blank new entry', () => {
		const draft = { ingredients: [{ ingredient: 'aglio', quantity: 2 }] };
		const back = submit(at(1, 'quantity', draft), draft, '3', choices, 'back');
		expect(back).toEqual({ draft: { ingredients: [{ ingredient: 'aglio', quantity: 3 }] } });
		expect(submit(at(1, 'note', draft), back.draft, '', choices, 'back')).toEqual(back);
		const two = { steps: [{ text: 'a' }, { text: 'b' }] };
		expect(submit(at(-3, 'text', two), two, ' ', choices, 'back')).toEqual({ draft: two });
	});

	it('refuses a wrong answer and drops the unit with the quantity', () => {
		const draft = { ingredients: [{ ingredient: 'aglio', quantity: 200, unit: 'spicchio' }] };
		expect(submit(at(1, 'quantity', draft), draft, '1/2', choices, 'next')).toEqual({
			draft,
			error: 'Scrivi un numero maggiore di 0, con il punto o la virgola (0,5, non 1/2).'
		});
		expect(submit(at(1, 'quantity', draft), draft, '', choices, 'next').draft).toEqual({
			ingredients: [{ ingredient: 'aglio' }]
		});
		expect(draft.ingredients[0].unit).toBe('spicchio');
	});

	it('resolves the ingredient of a line', () => {
		for (const input of ['aglio', '  Aglio '])
			expect(submit(at(1, 'ingredient'), {}, input, choices, 'next')).toEqual({
				draft: { ingredients: [{ ingredient: 'aglio' }] }
			});
		const added = submit(at(1, 'ingredient'), {}, 'Peperoncino', choices, 'next').draft;
		expect(added).toEqual({
			ingredients: [{ ingredient: 'peperoncino' }],
			new_ingredients: { peperoncino: 'Peperoncino' }
		});
		expect(inputOf(at(1, 'ingredient', added), added, choices)).toBe('Peperoncino');
		const twice = submit(at(2, 'ingredient', added), added, 'Peperoncino', choices, 'next').draft;
		expect(twice.new_ingredients).toEqual({ peperoncino: 'Peperoncino' });
		expect(pendingOf(twice, choices)).toEqual([{ id: 'peperoncino', name: 'Peperoncino' }]);
		const renamed = submit(at(1, 'ingredient', added), added, 'Aglio', choices, 'next').draft;
		expect(renamed).toEqual({ ingredients: [{ ingredient: 'aglio' }] });
		expect(pendingOf(renamed, choices)).toEqual([]);
		expect(readInput(at(1, 'ingredient'), '???', choices)).toEqual({
			error: 'Il nome non dà un id: usa almeno una lettera o una cifra.'
		});
		expect(readInput(at(1, 'ingredient'), ' ', choices)).toEqual({
			error: 'Questa risposta è obbligatoria.'
		});
	});

	it('answers the groups question', () => {
		const draft = { title: 'Torta' };
		expect(submitGroups('ingredients', draft, undefined, 'next')).toEqual({
			draft,
			error: 'Scegli una risposta.'
		});
		expect(submitGroups('ingredients', draft, undefined, 'back')).toEqual({ draft });
		const yes = submitGroups('steps', draft, 'yes', 'next').draft;
		expect(submitGroups('ingredients', yes, 'no', 'next').draft).toEqual({
			title: 'Torta',
			steps_grouped: true,
			lines_grouped: false
		});
		expect(draft).toEqual({ title: 'Torta' });
	});
});

describe('created ingredients', () => {
	const categories: Choices = { ...noChoices, categories: [{ id: 'verdura', name: 'Verdura' }] };
	const one: Draft = {
		ingredients: [{ ingredient: 'peperoncino' }],
		new_ingredients: { peperoncino: 'Peperoncino' }
	};
	const two: Draft = {
		ingredients: [{ ingredient: 'zenzero' }, { ingredient: 'peperoncino' }],
		new_ingredients: { zenzero: 'Zenzero', peperoncino: 'Peperoncino' }
	};
	const costOf = (draft: Draft, number: number) =>
		entryScreen('new_ingredients', number, 'cost', draft)!;

	it('keeps the answers by id, whatever the position of the ingredient', () => {
		const before = structuredClone(one);
		const { draft } = submit(costOf(one, 1), one, 'low', noChoices, 'next');
		expect(draft.ingredient_drafts).toEqual({ peperoncino: { cost: 'low' } });
		expect(one).toEqual(before);
		const later = { ...two, ingredient_drafts: draft.ingredient_drafts };
		expect(inputOf(costOf(later, 2), later, noChoices)).toBe('low');
		expect(inputOf(costOf(later, 1), later, noChoices)).toBe('');
	});

	it('shows each new ingredient with its answers in words and links', () => {
		const described: Draft = {
			...one,
			ingredient_drafts: { peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan' } }
		};
		const rows = summaryRows(flowOf('recipe', described), described, categories);
		const created = rows.find((r) => r.screen.id === 'new_ingredients')!;
		expect(created.label).toBe('Ingredienti nuovi da creare?');
		expect(created.entries).toEqual([
			expect.objectContaining({
				number: 1,
				text: 'Peperoncino: Verdura, Costo basso, Vegano',
				isNew: false
			})
		]);
		expect(created.entries![0].screen.id).toBe('new_ingredients/1/category');
	});

	it('counts the hub as one more question', () => {
		const flow = flowOf('recipe', one);
		expect(progress(flow, screenById(flow, 'new_ingredients')!)).toEqual({ index: 17, total: 17 });
		const empty = flowOf('recipe');
		expect(progress(empty, screenById(empty, 'steps')!).total).toBe(16);
	});
});

describe('title initial', () => {
	it('capitalises the title, forwards and backwards', () => {
		for (const direction of ['next', 'back'] as const)
			expect(
				submit(recipeScreen('title'), {}, 'torta al limone', noChoices, direction).draft
			).toEqual({ title: 'Torta al limone' });
	});

	it('keeps an ingredient name as typed', () => {
		const flow = flowOf('ingredient', {});
		const screen = screenById(flow, 'name') as Extract<Screen, { type: 'field' }>;
		expect(submit(screen, {}, 'aglio Rosso', noChoices, 'next').draft).toEqual({
			name: 'aglio Rosso'
		});
	});
});
