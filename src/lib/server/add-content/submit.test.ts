import { describe, expect, it } from 'vitest';
import type { Choices } from '../../add-content/choices.ts';
import { parseIngredientDraft, parseRecipeDraft } from './submit.ts';

const choices: Choices = {
	courses: [],
	categories: [{ id: 'verdura', name: 'Verdura' }],
	units: [],
	tools: [],
	ingredients: []
};
const valid = {
	name: 'Zenzero',
	category: 'verdura',
	cost: 'low',
	diet: 'vegan',
	allergens: ['none']
};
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

	it('requires the allergens, and "Nessuno" alone', () => {
		expect(parse({ ...valid, allergens: undefined })).toEqual({
			ok: false,
			errors: [{ field: 'allergens', message: 'Questa risposta è obbligatoria.' }]
		});
		expect(parse({ ...valid, allergens: ['none', 'milk'] })).toEqual({
			ok: false,
			errors: [{ field: 'allergens', message: '"Nessuno" non si può scegliere insieme ad altri.' }]
		});
	});

	it('trims the texts and refuses a list where one choice is asked', () => {
		expect(parse({ ...valid, name: '  Zenzero ', description: ' \n ' })).toEqual({
			ok: true,
			draft: valid
		});
		expect(parse({ ...valid, cost: ['low'] })).toMatchObject({ errors: [{ field: 'cost' }] });
	});

	it('refuses what is not a JSON object, without throwing', () => {
		for (const text of ['{', 'null', '[]', '"x"', undefined, 3])
			expect(parseIngredientDraft(text, choices)).toEqual({
				ok: false,
				errors: [{ message: 'La bozza inviata non è valida.' }]
			});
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
		ingredient_drafts: {
			peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none'] }
		}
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
				ingredients: [{ ...valid, name: 'Peperoncino' }]
			}
		});
	});

	it('requires the allergens of a new ingredient', () => {
		const noAllergens = { peperoncino: { category: 'verdura', cost: 'low', diet: 'vegan' } };
		expect(errorsOf({ ...recipe, ingredient_drafts: noAllergens })).toEqual([
			{
				field: 'new_ingredients',
				entry: { number: 1, field: 'allergens' },
				message: 'Peperoncino: Questa risposta è obbligatoria.'
			}
		]);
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
		const noCost = { peperoncino: { category: 'verdura', diet: 'vegan', allergens: ['none'] } };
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

	it('trims every text and takes one of only spaces as missing', () => {
		expect(
			parse({
				...recipe,
				title: ' Torta al limone\n',
				source: '   ',
				ingredients: [
					{ ingredient: 'farina', quantity: 200, unit: 'g', note: '  ' },
					{ ingredient: ' peperoncino ' }
				],
				new_ingredients: { peperoncino: ' Peperoncino ' },
				steps: [{ text: ' Mescola. ' }]
			})
		).toEqual(parse(recipe));
		expect(errorsOf({ ...recipe, description: '   ' })).toEqual([
			{ field: 'description', message: 'Questa risposta è obbligatoria.' }
		]);
		expect(errorsOf({ ...recipe, steps: [{ text: '   ' }] })).toMatchObject([
			{ field: 'steps', entry: { number: 1, field: 'text' } }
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

describe('new list entries', () => {
	const stored = { ...choices, courses: [{ id: 'primo', name: 'Primo' }] };
	const recipe = {
		title: 'Torta',
		description: 'Buona.',
		servings: 2,
		prep_minutes: 5,
		difficulty: 1,
		course: 'x',
		lines_grouped: false,
		steps_grouped: false,
		ingredients: [{ ingredient: 'sale' }],
		new_ingredients: { sale: 'Sale' },
		ingredient_drafts: { sale: { ...valid, name: undefined, category: 'verdura' } },
		steps: [{ text: 'Mescola.' }]
	};
	const send = (extra: object) => parseRecipeDraft(JSON.stringify({ ...recipe, ...extra }), stored);

	it('reuses the stored equal one and ignores the unused', () => {
		const result = send({
			new_entries: { courses: { x: { name: ' primo ' } }, tools: { frusta: { name: 'Frusta' } } }
		});
		expect(result).toMatchObject({ ok: true, draft: { recipe: { course: 'primo' } } });
		expect(result).not.toHaveProperty('draft.newEntries');
	});

	it('returns the used ones, cleaned', () => {
		expect(send({ new_entries: { courses: { x: { name: ' frutta  secca ' } } } })).toMatchObject({
			ok: true,
			draft: {
				recipe: { course: 'frutta-secca' },
				newEntries: { courses: { 'frutta-secca': { name: 'Frutta secca' } } }
			}
		});
	});

	it('refuses a malformed one, used or not', () => {
		for (const new_entries of [{ units: { a: { name: ' ' } } }, { tools: [] }, 'x'])
			expect(send({ course: 'primo', new_entries })).toEqual({
				ok: false,
				errors: [{ message: 'La bozza inviata non è valida.' }]
			});
	});
});

describe('a course not in the database', () => {
	const draft = {
		title: 'Torta',
		description: 'Buona.',
		servings: 2,
		prep_minutes: 5,
		difficulty: 1,
		course: 'contorno',
		lines_grouped: false,
		steps_grouped: false,
		ingredients: [{ ingredient: 'aglio' }],
		steps: [{ text: 'Mescola.' }]
	};
	const send = (extra: object) =>
		parseRecipeDraft(JSON.stringify({ ...draft, ...extra }), {
			...choices,
			ingredients: [{ id: 'aglio', name: 'Aglio' }]
		});

	it('is accepted only with its new entry', () => {
		expect(send({ new_entries: { courses: { contorno: { name: 'Contorno' } } } }).ok).toBe(true);
		expect(send({})).toMatchObject({ ok: false, errors: [{ field: 'course' }] });
	});
});
