import { describe, expect, it } from 'vitest';
import type { Choices } from '../../add-content/choices.ts';
import { pageErrors, parseIngredientDraft, parseRecipeDraft } from './submit.ts';

const choices: Choices = {
	courses: [],
	categories: [{ id: 'verdura', name: 'Verdura' }],
	units: [],
	tools: [],
	ingredients: []
};
const valid = { name: 'Zenzero', category: 'verdura', cost: 'low', diet: 'vegan' };
const parse = (value: unknown) => parseIngredientDraft(JSON.stringify(value), choices);

describe('parseIngredientDraft', () => {
	it('keeps a valid draft, unknown keys dropped', () => {
		expect(parse({ ...valid, months: [1, 2], extra: 'x', steps: [] })).toEqual({
			ok: true,
			draft: { ...valid, months: [1, 2] }
		});
	});

	it('gives Italian errors per field', () => {
		expect(parse({ ...valid, cost: 'free', name: 5 })).toEqual({
			ok: false,
			errors: [
				{ field: 'name', message: 'Questa risposta non è del tipo giusto.' },
				{ field: 'cost', message: '"free" non è tra le scelte possibili.' }
			]
		});
		expect(parse({ ...valid, name: undefined })).toEqual({
			ok: false,
			errors: [{ field: 'name', message: 'Questa risposta è obbligatoria.' }]
		});
		expect(parse({ ...valid, category: 'carne' })).toEqual({
			ok: false,
			errors: [{ field: 'category', message: '"carne" non è tra le scelte possibili.' }]
		});
	});

	it('refuses what is not a JSON object, without throwing', () => {
		for (const text of ['{', 'null', '[]', '"x"', undefined, 3])
			expect(parseIngredientDraft(text, choices)).toEqual({
				ok: false,
				errors: [{ message: 'La bozza inviata non è valida.' }]
			});
	});
});

describe('pageErrors', () => {
	it('lists the errors of a check and of a save', () => {
		const target = { kind: 'ingredient' as const, id: 'zenzero' };
		expect(
			pageErrors({
				ok: false,
				errors: [{ target, field: 'name', message: 'Esiste.' }],
				contentErrors: [{ path: 'content/x.yaml', line: 2, message: 'bad' }]
			})
		).toEqual([
			{ field: 'name', message: 'Esiste.' },
			{ message: 'content/x.yaml:2: bad\n1 error: the database was not changed.' }
		]);
		expect(pageErrors({ ok: false, step: 'write', message: 'No.' })).toEqual([{ message: 'No.' }]);
	});

	it('links an error of a pending ingredient to its entry', () => {
		const pending = [{ id: 'peperoncino', name: 'Peperoncino' }];
		const at = (field: string, message: string) => ({
			ok: false as const,
			errors: [{ target: { kind: 'ingredient' as const, id: 'peperoncino' }, field, message }],
			contentErrors: []
		});
		expect(pageErrors(at('cost', 'Manca.'), pending)).toEqual([
			{ field: 'new_ingredients', entry: { number: 1, field: 'cost' }, message: 'Manca.' }
		]);
		expect(pageErrors(at('name', 'Esiste.'), pending)).toEqual([{ message: 'Esiste.' }]);
		const recipe = {
			ok: false as const,
			errors: [
				{ target: { kind: 'recipe' as const, id: 'torta' }, field: 'title', message: 'No.' }
			],
			contentErrors: []
		};
		expect(pageErrors(recipe, pending)).toEqual([{ field: 'title', message: 'No.' }]);
	});
});

describe('parseRecipeDraft', () => {
	const recipeChoices: Choices = {
		courses: [{ id: 'dolce', name: 'Dolce' }],
		categories: [{ id: 'verdura', name: 'Verdura' }],
		units: [
			{ id: 'g', name: 'g' },
			{ id: 'spicchio', name: 'spicchio', plural: 'spicchi' }
		],
		tools: [{ id: 'forno', name: 'Forno' }],
		ingredients: [{ id: 'farina', name: 'Farina' }]
	};
	const recipe = {
		title: 'Torta al limone',
		description: 'Buona.',
		servings: 6,
		prep_minutes: 20,
		difficulty: 2,
		course: 'dolce',
		tools: ['forno'],
		lines_grouped: false,
		steps_grouped: false,
		ingredients: [
			{ ingredient: 'farina', quantity: 200, unit: 'g' },
			{ ingredient: 'peperoncino' }
		],
		new_ingredients: { peperoncino: 'Peperoncino' },
		steps: [{ text: 'Mescola.' }],
		ingredient_drafts: { peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan' } }
	};
	const parse = (value: unknown) => parseRecipeDraft(JSON.stringify(value), recipeChoices);
	const errorsOf = (value: unknown) => {
		const result = parse(value);
		if (result.ok) throw new Error('expected a refusal');
		return result.errors;
	};
	const { ingredient_drafts: _answers, ...withoutAnswers } = recipe; // eslint-disable-line @typescript-eslint/no-unused-vars

	it('keeps a valid recipe with its new ingredient, exactly', () => {
		expect(parse(recipe)).toEqual({
			ok: true,
			draft: {
				recipe: { ...withoutAnswers },
				ingredients: [{ name: 'Peperoncino', category: 'verdura', cost: 'low', diet: 'vegan' }]
			}
		});
	});

	it('refuses a line that is not complete or not allowed, with its entry', () => {
		expect(errorsOf({ ...recipe, ingredients: [{ ingredient: 'farina', unit: 'g' }] })).toEqual([
			{
				field: 'ingredients',
				entry: { number: 1, field: 'quantity' },
				message: "Ingrediente 1: Senza una quantità non si può indicare l'unità di misura."
			}
		]);
		expect(
			errorsOf({ ...recipe, ingredients: [{ ingredient: 'farina', quantity: 1, unit: 'zzz' }] })
		).toEqual([
			{
				field: 'ingredients',
				entry: { number: 1, field: 'unit' },
				message: 'Ingrediente 1: "zzz" non è tra le scelte possibili.'
			}
		]);
		expect(errorsOf({ ...recipe, ingredients: [{ ingredient: 'nope' }] })).toEqual([
			{
				field: 'ingredients',
				entry: { number: 1, field: 'ingredient' },
				message: 'Ingrediente 1: "nope" non è tra le scelte possibili.'
			}
		]);
	});

	it('refuses a group on some lines only, and missing groups answers', () => {
		const grouped = [
			{ ingredient: 'farina', quantity: 200, unit: 'g', group: 'Impasto' },
			{ ingredient: 'farina', quantity: 1, unit: 'g' }
		];
		expect(errorsOf({ ...recipe, lines_grouped: true, ingredients: grouped })).toEqual([
			{
				field: 'ingredients',
				entry: { number: 2, field: 'group' },
				message: 'Ingrediente 2: Questa risposta è obbligatoria.'
			}
		]);
		const { lines_grouped: _lines, ...noGroups } = recipe; // eslint-disable-line @typescript-eslint/no-unused-vars
		expect(errorsOf(noGroups)).toEqual([
			{ field: 'lines_grouped', message: 'Scegli una risposta.' }
		]);
	});

	it('refuses a step without text and an empty list', () => {
		expect(errorsOf({ ...recipe, steps: [{ group: 'Cottura' }] })).toEqual([
			{
				field: 'steps',
				entry: { number: 1, field: 'text' },
				message: 'Passaggio 1: Questa risposta è obbligatoria.'
			}
		]);
		expect(errorsOf({ ...recipe, steps: [] })).toEqual([
			{ field: 'steps', message: 'Questa risposta è obbligatoria.' }
		]);
	});

	it('refuses a new ingredient whose id is not its name, and wrong or missing answers', () => {
		expect(errorsOf({ ...recipe, new_ingredients: { peperoncino: 'Zenzero' } })).toEqual([
			{ message: 'La bozza inviata non è valida.' }
		]);
		const { ingredient_drafts: _drop, ...dropped } = recipe; // eslint-disable-line @typescript-eslint/no-unused-vars
		expect(errorsOf(dropped)).toContainEqual({
			field: 'new_ingredients',
			entry: { number: 1, field: 'category' },
			message: 'Peperoncino: Questa risposta è obbligatoria.'
		});
		const wrong = { peperoncino: { ...recipe.ingredient_drafts.peperoncino, category: 'zzz' } };
		expect(errorsOf({ ...recipe, ingredient_drafts: wrong })).toEqual([
			{
				field: 'new_ingredients',
				entry: { number: 1, field: 'category' },
				message: 'Peperoncino: "zzz" non è tra le scelte possibili.'
			}
		]);
		const noCost = { peperoncino: { category: 'verdura', diet: 'vegan' } };
		expect(errorsOf({ ...recipe, ingredient_drafts: noCost })).toEqual([
			{
				field: 'new_ingredients',
				entry: { number: 1, field: 'cost' },
				message: 'Peperoncino: Questa risposta è obbligatoria.'
			}
		]);
	});

	it('refuses what is over the limits, answering only that', () => {
		const steps = Array.from({ length: 101 }, () => ({ text: 'x' }));
		expect(errorsOf({ ...recipe, steps })).toEqual([
			{ field: 'steps', message: 'Ci sono troppe voci in questo elenco.' }
		]);
		expect(errorsOf({ ...recipe, steps: [{ text: 'y'.repeat(5001) }] })).toEqual([
			{ message: 'La bozza inviata non è valida.' }
		]);
	});

	it('refuses what is not a draft, without throwing', () => {
		for (const text of ['non json', '[]', 'null']) {
			expect(parseRecipeDraft(text, recipeChoices)).toEqual({
				ok: false,
				errors: [{ message: 'La bozza inviata non è valida.' }]
			});
		}
		const proto = '{"__proto__": {"polluted": true}, "title": "Torta"}';
		const result = parseRecipeDraft(proto, recipeChoices);
		expect(result.ok).toBe(false);
		expect(({} as Record<string, unknown>).polluted).toBeUndefined();
	});
});
