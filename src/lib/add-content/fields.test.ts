import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allergens, costs, countryCodes, diets } from '../content-codes.ts';
import { recipeToYaml } from '../server/add-content/serialize.ts';
import { snap } from '../server/content/test-support.ts';
import { validate } from '../server/content/validate.ts';
import { emptyRecipeDraft } from './draft.ts';
import type { RecipeDraft } from './draft.ts';
import {
	addPick,
	checkAnswer,
	ingredientFields,
	lineFields,
	parseAnswer,
	recipeFields,
	stepFields
} from './fields.ts';
import type { Field } from './fields.ts';

/** The top-level keys of a template, active or commented, in order. */
const templateKeys = (kind: string) => [
	...new Set(
		[
			...readFileSync(`content/templates/${kind}.yaml`, 'utf8').matchAll(/^(?:# )?([a-z_]+):/gm)
		].map((m) => m[1])
	)
];
const keys = (fields: Field[]) => fields.map((f) => f.key);
const required = (fields: Field[]) => fields.filter((f) => f.required).map((f) => f.key);
const at = (fields: Field[], key: string) => fields.find((f) => f.key === key)!;
const all = [recipeFields, ingredientFields, lineFields, stepFields].flat();

describe('field catalogue', () => {
	it('has every field of the templates, in their order, and no id or photo', () => {
		expect(keys(recipeFields)).toEqual(templateKeys('recipe'));
		// `deleted` is not asked: the backup writes it.
		expect([...keys(ingredientFields), 'deleted']).toEqual(templateKeys('ingredient'));
		expect(keys(lineFields)).toEqual(['ingredient', 'quantity', 'unit', 'note', 'group']);
		expect(keys(stepFields)).toEqual(['group', 'text']);
		expect(at(recipeFields, 'ingredients').fields).toBe(lineFields);
		expect(at(recipeFields, 'steps').fields).toBe(stepFields);
		const templates = ['recipe', 'ingredient']
			.map((kind) => `content/templates/${kind}.yaml`)
			.map((p) => readFileSync(p, 'utf8'))
			.join('');
		for (const f of all) {
			expect(['id', 'photo']).not.toContain(f.key);
			expect(templates).toContain(f.key);
		}
	});

	it('asks the inventor and then the link, both optional', () => {
		const from = keys(recipeFields).indexOf('course');
		expect(recipeFields.slice(from, from + 4)).toMatchObject([
			{ key: 'course' },
			{
				key: 'source',
				kind: 'text',
				required: false,
				question: "Chi l'ha ideata?",
				hint: 'Una persona, un libro o un sito.'
			},
			{
				key: 'link',
				kind: 'text',
				required: false,
				question: 'Link alla ricetta su un altro sito?',
				hint: "L'indirizzo della pagina, che inizia con https:// o http://."
			},
			{ key: 'notes' }
		]);
	});

	it('requires what the import requires', () => {
		expect(required(recipeFields)).toEqual([
			...['title', 'description', 'servings', 'prep_minutes', 'difficulty', 'course'],
			...['ingredients', 'steps']
		]);
		// The import leaves the allergens optional: a file can say "not stated".
		expect(required(ingredientFields)).toEqual(['name', 'category', 'cost', 'diet', 'allergens']);
		expect(required(lineFields)).toEqual(['ingredient']);
		expect(required(stepFields)).toEqual(['text']);
	});

	it('has a question and a hint for every field, options or a source for choices, min for integers', () => {
		for (const f of all) {
			expect(f.question.trim(), f.key).not.toBe('');
			expect(f.hint.trim(), f.key).not.toBe('');
			if (f.kind === 'choice' || f.kind === 'choices')
				expect(f.options ?? f.source, f.key).toBeDefined();
			if (f.kind === 'integer') expect(f.min, f.key).toBeDefined();
		}
	});

	it('has the fixed options of content-codes.ts with Italian labels', () => {
		const values = (f: Field) => f.options!.map((o) => o.value);
		expect(values(at(ingredientFields, 'cost'))).toEqual(costs);
		expect(values(at(ingredientFields, 'diet'))).toEqual(diets);
		expect(values(at(ingredientFields, 'allergens'))).toEqual(['none', ...allergens]);
		expect(values(at(ingredientFields, 'months'))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
		expect(values(at(ingredientFields, 'origin'))).toEqual(countryCodes);
		expect(at(ingredientFields, 'cost').options![0].label).toBe('Costo basso');
		expect(at(ingredientFields, 'allergens').options!.slice(0, 2)).toEqual([
			{ value: 'none', label: 'Nessuno' },
			{ value: 'gluten', label: 'Glutine' }
		]);
		expect(at(ingredientFields, 'months').options![0].label).toBe('Gennaio');
		expect(at(ingredientFields, 'origin').options!.find((o) => o.value === 'IT')!.label).toBe(
			'Italia'
		);
		for (const o of all.flatMap((f) => f.options ?? [])) expect(o.label).not.toBe('');
	});
});

describe('parseAnswer', () => {
	const quantity = at(lineFields, 'quantity');
	const servings = at(recipeFields, 'servings');

	it('reads numbers with a point or a comma, refusing fractions', () => {
		expect(parseAnswer(quantity, '0,5')).toEqual({ value: 0.5 });
		expect(parseAnswer(quantity, '0.5')).toEqual({ value: 0.5 });
		for (const t of ['1/2', 'abc', '0']) expect(parseAnswer(quantity, t).error).toMatch(/numero/);
		expect(parseAnswer(servings, '4')).toEqual({ value: 4 });
		for (const t of ['2.5', '0']) expect(parseAnswer(servings, t).error).toMatch(/intero/);
	});

	it('trims texts; a blank required one is an error, a blank optional one is skipped', () => {
		expect(parseAnswer(at(recipeFields, 'title'), '  Pasta ')).toEqual({ value: 'Pasta' });
		expect(parseAnswer(at(recipeFields, 'title'), '   ').error).toMatch(/obbligatoria/);
		expect(parseAnswer(at(recipeFields, 'source'), '   ')).toEqual({ value: undefined });
	});

	it('accepts only web addresses as a link', () => {
		const link = at(recipeFields, 'link');
		expect(parseAnswer(link, '  https://www.example.com/ricette/pasta?porzioni=4  ')).toEqual({
			value: 'https://www.example.com/ricette/pasta?porzioni=4'
		});
		expect(parseAnswer(link, 'http://example.com')).toEqual({ value: 'http://example.com' });
		for (const t of [
			'example.com',
			'javascript:alert(1)',
			'mailto:a@example.com',
			'https://',
			'https://example.com/a b'
		])
			expect(parseAnswer(link, t).error, t).toBe(
				'Scrivi un indirizzo che inizia con https:// o http://.'
			);
	});

	it('reads several choices and checks fixed options', () => {
		expect(parseAnswer(at(ingredientFields, 'months'), '11, 12')).toEqual({ value: [11, 12] });
		expect(parseAnswer(at(ingredientFields, 'origin'), 'IT,FR')).toEqual({ value: ['IT', 'FR'] });
		expect(parseAnswer(at(ingredientFields, 'cost'), 'cheap').error).toMatch(/scelte/);
		expect(parseAnswer(at(ingredientFields, 'months'), '13').error).toMatch(/scelte/);
	});
});

describe('checkAnswer', () => {
	it('checks a source field against the given options only', () => {
		const course = at(recipeFields, 'course');
		expect(checkAnswer(course, 'primi')).toBeUndefined();
		expect(checkAnswer(course, 'primi', [{ value: 'primo', label: 'Primo' }])).toMatch(/scelte/);
		expect(checkAnswer(course, undefined)).toMatch(/obbligatoria/);
	});

	it('requires the allergens, and "Nessuno" alone', () => {
		const field = at(ingredientFields, 'allergens');
		const required = 'Questa risposta è obbligatoria.';
		expect(
			[undefined, [], ['none'], ['milk'], ['none', 'milk']].map((v) => checkAnswer(field, v))
		).toEqual([
			required,
			required,
			undefined,
			undefined,
			'"Nessuno" non si può scegliere insieme ad altri.'
		]);
	});

	it('replaces the picks when "Nessuno" or an allergen follows the other', () => {
		let picks: string[] = [];
		const after = ['milk', 'eggs', 'none', 'gluten'].map(
			(v) => (picks = addPick(picks, v, 'none'))
		);
		expect(after).toEqual([['milk'], ['milk', 'eggs'], ['none'], ['gluten']]);
		expect(addPick(['1'], '2')).toEqual(['1', '2']);
	});

	// `snap()` has the ingredient `pomodoro`, the course `primo` and the unit `g`.
	const base: RecipeDraft = {
		...emptyRecipeDraft(),
		title: 'Pasta',
		description: 'Semplice',
		servings: 2,
		prep_minutes: 5,
		difficulty: 1,
		course: 'primo',
		ingredients: [{ ingredient: 'pomodoro', quantity: 1 }],
		steps: [{ text: 'Cuocere' }]
	};
	const importAccepts = (draft: RecipeDraft, key: string) => {
		const text = recipeToYaml(draft);
		const line = text.split('\n').findIndex((l) => l.trimStart().startsWith(`${key}:`)) + 1;
		const { errors } = validate(snap({ recipes: { pasta: text } }));
		return !errors.some((e) => e.line === line);
	};

	it('refuses numbers over their upper limits', () => {
		for (const [key, max, range] of [
			['servings', 30, 'da 1 a 30'],
			['prep_minutes', 2880, 'da 0 a 2880'],
			['cook_minutes', 2880, 'da 0 a 2880']
		] as const) {
			const field = at(recipeFields, key);
			expect(checkAnswer(field, max), key).toBeUndefined();
			for (const n of [max + 1, 1e20])
				expect(checkAnswer(field, n), key).toBe(`Scrivi un numero intero ${range}.`);
		}
	});

	it.each([0, 1, 5, 6, -1, 30, 31, 2880, 2881])('gives the verdict of the import on %d', (n) => {
		for (const key of ['servings', 'prep_minutes', 'cook_minutes', 'difficulty']) {
			expect(checkAnswer(at(recipeFields, key), n) === undefined, key).toBe(
				importAccepts({ ...base, [key]: n }, key)
			);
		}
		const line = { ingredient: 'pomodoro', quantity: n };
		expect(checkAnswer(at(lineFields, 'quantity'), n) === undefined, 'quantity').toBe(
			importAccepts({ ...base, ingredients: [line] }, 'quantity')
		);
	});
});
