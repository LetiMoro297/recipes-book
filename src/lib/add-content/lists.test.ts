import { describe, expect, it } from 'vitest';
import type { Choices } from './choices.ts';
import {
	entryFieldsOf,
	entryProblem,
	listFieldOf,
	listProblem,
	moveEntry,
	pendingOf,
	pruneNewIngredients,
	recipeOf,
	registerIngredient,
	removeEntry,
	resolveIngredient,
	setEntryValue,
	setGrouped
} from './lists.ts';

const noChoices: Choices = { courses: [], categories: [], units: [], tools: [], ingredients: [] };
const choices: Choices = {
	...noChoices,
	units: [{ id: 'g', name: 'g' }],
	ingredients: [
		{ id: 'aglio', name: 'Aglio' },
		{ id: 'farina', name: 'Farina' }
	]
};
const lines = listFieldOf('ingredients');
const steps = listFieldOf('steps');
const keys = (fields: { key: string }[]) => fields.map((f) => f.key);

describe('rules of an entry', () => {
	it('asks the unit only with a quantity and the group only when grouped', () => {
		expect(keys(entryFieldsOf(lines, { ingredient: 'sale' }, false))).toEqual([
			'ingredient',
			'quantity',
			'note'
		]);
		expect(keys(entryFieldsOf(lines, { ingredient: 'farina', quantity: 200 }, false))).toEqual([
			'ingredient',
			'quantity',
			'unit',
			'note'
		]);
		const grouped = entryFieldsOf(lines, {}, true);
		expect(keys(grouped)).toEqual(['ingredient', 'quantity', 'note', 'group']);
		expect(grouped.at(-1)!.required).toBe(true);
		expect(keys(entryFieldsOf(steps, {}, true))).toEqual(['group', 'text']);
		expect(entryFieldsOf(steps, {}, true)[0].required).toBe(true);
		expect(keys(entryFieldsOf(steps, {}, false))).toEqual(['text']);
	});

	it('gives the first problem of an entry with the core errors', () => {
		const missing = { field: 'group', error: 'Questa risposta è obbligatoria.' };
		const problem = (...a: Parameters<typeof entryProblem>) => {
			const p = entryProblem(...a);
			return p && { field: p.field.key, error: p.error };
		};
		expect(problem(steps, { text: 'Mescola.' }, true)).toEqual(missing);
		expect(problem(steps, { group: '  ', text: 'Mescola.' }, true)).toEqual(missing);
		expect(problem(steps, { text: 'Mescola.' }, false)).toBeUndefined();
		expect(
			problem(lines, { ingredient: 'farina', quantity: 1, unit: 'kg' }, false, choices)
		).toEqual({ field: 'unit', error: '"kg" non è tra le scelte possibili.' });
		expect(problem(lines, { ingredient: 'sale' }, false, choices)?.field).toBe('ingredient');
		expect(
			problem(lines, { ingredient: 'sale' }, false, choices, { sale: 'Sale' })
		).toBeUndefined();
		expect(problem(lines, { ingredient: 'farina', quantity: -1 }, false, choices)).toEqual({
			field: 'quantity',
			error: 'Scrivi un numero maggiore di 0, con il punto o la virgola (0,5, non 1/2).'
		});
	});

	it('refuses an empty or incomplete list', () => {
		expect(listProblem(lines, {}, choices)).toBe('Questa risposta è obbligatoria.');
		expect(
			listProblem(lines, { lines_grouped: true, ingredients: [{ ingredient: 'farina' }] }, choices)
		).toBe('Completa le voci segnate.');
		expect(
			listProblem(lines, { ingredients: [{ ingredient: 'farina' }] }, choices)
		).toBeUndefined();
	});

	it('gives the core recipe draft', () => {
		expect(recipeOf({ title: 'Torta', steps: [{ text: 'Mescola.' }] })).toEqual({
			title: 'Torta',
			ingredients: [],
			steps: [{ text: 'Mescola.' }],
			lines_grouped: false,
			steps_grouped: false,
			new_ingredients: {}
		});
	});
});

describe('draft changes', () => {
	const two = { ingredients: [{ ingredient: 'farina' }, { ingredient: 'aglio', unit: 'g' }] };

	it('adds and edits entries, refusing a number out of reach', () => {
		const edited = setEntryValue(two, 'ingredients', 2, 'quantity', 3)!;
		expect(edited.ingredients).toEqual([
			{ ingredient: 'farina' },
			{ ingredient: 'aglio', unit: 'g', quantity: 3 }
		]);
		const added = setEntryValue(edited, 'ingredients', 3, 'ingredient', 'sale')!;
		expect((added.ingredients as unknown[])[2]).toEqual({ ingredient: 'sale' });
		expect(setEntryValue(added, 'ingredients', 5, 'note', 'x')).toBeUndefined();
		expect(setEntryValue(added, 'ingredients', 0, 'note', 'x')).toBeUndefined();
		expect(two.ingredients[1]).toEqual({ ingredient: 'aglio', unit: 'g' });
	});

	it('drops the unit with the quantity and never keeps an empty entry', () => {
		const draft = { ingredients: [{ ingredient: 'farina', quantity: 200, unit: 'g' }] };
		expect(setEntryValue(draft, 'ingredients', 1, 'quantity', undefined)).toEqual({
			ingredients: [{ ingredient: 'farina' }]
		});
		expect(setEntryValue(two, 'ingredients', 3, 'ingredient', undefined)).toBe(two);
		expect(setEntryValue({ steps: [{ text: 'a' }] }, 'steps', 1, 'text', undefined)).toEqual({});
	});

	it('removes and moves entries', () => {
		const abc = { steps: [{ text: 'a' }, { text: 'b' }, { text: 'c' }] };
		const texts = (d: Record<string, unknown>) =>
			(d.steps as { text: string }[]).map((s) => s.text);
		const removed = removeEntry(abc, 'steps', 2);
		expect(texts(removed)).toEqual(['a', 'c']);
		const up = moveEntry(removed, 'steps', 2, -1);
		expect(texts(up)).toEqual(['c', 'a']);
		expect(moveEntry(up, 'steps', 1, -1)).toBe(up);
		expect(moveEntry(up, 'steps', 2, 1)).toBe(up);
		expect(texts(abc)).toEqual(['a', 'b', 'c']);
	});

	it('removes the groups when they stop and leaves the entries when they start', () => {
		const draft = {
			lines_grouped: true,
			ingredients: [
				{ ingredient: 'farina', group: 'Impasto' },
				{ ingredient: 'uovo', group: 'Crema' }
			],
			steps: [{ group: 'Cottura', text: 'Inforna.' }]
		};
		expect(setGrouped(draft, 'ingredients', false)).toEqual({
			lines_grouped: false,
			ingredients: [{ ingredient: 'farina' }, { ingredient: 'uovo' }],
			steps: draft.steps
		});
		const plain = { lines_grouped: false, ingredients: [{ ingredient: 'farina' }] };
		const started = setGrouped(plain, 'ingredients', true);
		expect(started).toEqual({ ...plain, lines_grouped: true });
		expect(listProblem(lines, started, choices)).toBe('Completa le voci segnate.');
		expect(entryProblem(lines, { ingredient: 'farina' }, true, choices)?.field.key).toBe('group');
	});
});

describe('ingredients of the lines', () => {
	it('resolves an existing ingredient by id or name, a new one, and no id', () => {
		expect(resolveIngredient('aglio', choices)).toEqual({ value: 'aglio' });
		expect(resolveIngredient('  Aglio ', choices)).toEqual({ value: 'aglio' });
		expect(resolveIngredient('Peperoncino', choices)).toEqual({
			value: 'peperoncino',
			name: 'Peperoncino'
		});
		expect(resolveIngredient('???', choices)).toEqual({
			error: 'Il nome non dà un id: usa almeno una lettera o una cifra.'
		});
	});

	it('registers a new ingredient once and lists it pending', () => {
		const draft = { ingredients: [{ ingredient: 'peperoncino' }, { ingredient: 'peperoncino' }] };
		const once = registerIngredient(draft, 'Peperoncino');
		const twice = registerIngredient(once, 'Peperoncino');
		expect(twice.new_ingredients).toEqual({ peperoncino: 'Peperoncino' });
		expect(draft).not.toHaveProperty('new_ingredients');
		expect(pendingOf(twice, choices)).toEqual([{ id: 'peperoncino', name: 'Peperoncino' }]);
		expect(pendingOf({ ...twice, ingredients: [{ ingredient: 'aglio' }] }, choices)).toEqual([]);
	});

	it('drops a registration no line uses', () => {
		const draft = {
			ingredients: [{ ingredient: 'peperoncino' }],
			new_ingredients: { peperoncino: 'Peperoncino' }
		};
		const renamed = setEntryValue(draft, 'ingredients', 1, 'ingredient', 'aglio')!;
		expect(renamed).toEqual({ ingredients: [{ ingredient: 'aglio' }] });
		expect(pendingOf(renamed, choices)).toEqual([]);
		expect(pruneNewIngredients(draft)).toEqual(draft);
	});
});
