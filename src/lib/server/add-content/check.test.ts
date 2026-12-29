import { describe, expect, it } from 'vitest';
import { addNewIngredient, draftId, emptyRecipeDraft } from '../../add-content/draft.ts';
import type { IngredientDraft, RecipeDraft } from '../../add-content/draft.ts';
import { ingredientWith, recipeWith, snap } from '../content/test-support.ts';
import { validate } from '../content/validate.ts';
import { checkAddition } from './check.ts';
import type { Addition } from './check.ts';
import { ingredientToYaml, recipeToYaml } from './serialize.ts';

const recipe = (o: Partial<RecipeDraft> = {}): RecipeDraft => ({
	...emptyRecipeDraft(),
	title: 'Sugo semplice',
	description: 'Veloce.',
	servings: 2,
	prep_minutes: 5,
	difficulty: 1,
	course: 'primo',
	tools: ['forno'],
	ingredients: [{ ingredient: 'pomodoro', quantity: 200, unit: 'g' }],
	steps: [{ text: 'Cuocere.' }],
	...o
});
const ingredient = (o: IngredientDraft = {}): IngredientDraft => ({
	name: 'Peperoncino',
	category: 'verdura',
	cost: 'low',
	diet: 'vegan',
	...o
});
/** A recipe that uses new ingredients, after an existing one. */
const using = (names: string[], o: Partial<RecipeDraft> = {}) => {
	const r = recipe(o);
	for (const name of names) r.ingredients.push({ ingredient: addNewIngredient(r, name) });
	return r;
};

const existing = {
	ingredients: [
		{ id: 'pomodoro', name: 'Pomodoro' },
		{ id: 'aglio', name: 'Aglio' },
		{ id: 'pesto', name: 'Pesto' },
		{ id: 'agrume', name: 'Limone' }
	],
	recipeExists: false
};
const errorsOf = (addition: Addition, state = existing, retry?: Set<string>) => {
	const result = checkAddition(addition, state, retry);
	return result.ok ? [] : result.errors;
};
const repeated = 'La stessa scelta è ripetuta.';

describe('same verdict and rows as the import', () => {
	/** What the import says of the same content, beside the same existing one. */
	const imported = ({ recipe: r, ingredients }: Addition) =>
		validate(
			snap({
				ingredients: {
					...Object.fromEntries(
						existing.ingredients.map(({ id, name }) => [id, ingredientWith(`name: ${name}`)])
					),
					...Object.fromEntries(ingredients.map((d) => [draftId(d), ingredientToYaml(d)]))
				},
				recipes: { pasta: recipeWith(), ...(r && { [draftId(r)]: recipeToYaml(r) }) }
			})
		);
	const alone = (o: IngredientDraft) => ({ ingredients: [ingredient(o)] });
	const only = (o: Partial<RecipeDraft>) => ({ recipe: recipe(o), ingredients: [] });
	const cases: [string, Addition, string[]][] = [
		['a recipe', only({}), []],
		['no tools', only({ tools: undefined }), []],
		[
			'every optional answer',
			only({
				index_title: 'semplice',
				cook_minutes: 0,
				source: 'Nonna',
				link: 'https://example.com/pasta',
				notes: 'Buono.',
				lines_grouped: true,
				steps_grouped: true,
				ingredients: [{ ingredient: 'aglio', note: 'tritato', group: 'Base' }],
				steps: [{ text: 'Cuocere.', group: 'Cottura' }]
			}),
			[]
		],
		['an ingredient', alone({ months: [11, 12], origin: ['CN', 'IN'], allergens: ['milk'] }), []],
		[
			'a recipe with a new ingredient',
			{ recipe: using(['Peperoncino']), ingredients: [ingredient()] },
			[]
		],
		['a name already used', alone({ name: 'LIMONE' }), ['name']],
		[
			'an index title not in the title',
			only({ title: 'Pasta al limone', index_title: 'Limone' }),
			['index_title']
		],
		['a title starting with a digit', only({ title: '4 formaggi' }), ['title']],
		['its index title', only({ title: '4 formaggi', index_title: 'formaggi' }), []],
		[
			'an index title starting with a digit',
			only({ title: 'I 4 formaggi', index_title: '4 formaggi' }),
			['index_title']
		],
		['an accented first letter', only({ title: 'È pronto' }), []],
		['a repeated tool', only({ tools: ['forno', 'forno'] }), ['tools']],
		['a repeated month', alone({ months: [1, 1] }), ['months']],
		['a repeated origin', alone({ origin: ['IT', 'IT'] }), ['origin']],
		['a repeated allergen', alone({ allergens: ['milk', 'milk'] }), ['allergens']],
		['no allergens declared', alone({ allergens: ['none'] }), []],
		['none with an allergen', alone({ allergens: ['none', 'milk'] }), ['allergens']]
	];

	it.each(cases)('%s', (_name, addition, fields) => {
		const { content, errors } = imported(addition);
		const result = checkAddition(addition, existing);
		expect(errors).toHaveLength(fields.length);
		if (!result.ok) return expect(result.errors.map((e) => e.field)).toEqual(fields);
		expect(fields).toEqual([]);
		expect(result.rows).toEqual({
			recipes: content!.recipes.slice(1),
			ingredients: content!.ingredients.slice(existing.ingredients.length)
		});
	});
});

describe('ids', () => {
	it('refuses the id of an existing recipe, at the title', () => {
		const addition = { recipe: recipe({ title: 'Pasta aglio olio' }), ingredients: [] };
		expect(errorsOf(addition, { ...existing, recipeExists: true })).toEqual([
			{
				field: 'title',
				message: 'L\'id "pasta-aglio-olio" esiste già: scegli un altro nome.'
			}
		]);
	});

	it('refuses an existing, an empty and a repeated id of an ingredient, at the name', () => {
		expect(errorsOf({ ingredients: [ingredient({ name: 'Aglio' })] })).toEqual([
			{ field: 'name', message: 'L\'id "aglio" esiste già: scegli un altro nome.' }
		]);
		const empty = 'Il nome non dà un id: usa almeno una lettera o una cifra.';
		expect(errorsOf({ ingredients: [ingredient({ name: '!!!' })] })).toEqual([
			{ field: 'name', message: empty }
		]);
		expect(errorsOf({ recipe: recipe({ title: '!!!' }), ingredients: [] })).toEqual([
			{ field: 'title', message: empty }
		]);
		expect(errorsOf({ ingredients: [ingredient(), ingredient()] })).toEqual([
			{ field: 'name', message: expect.stringContaining("un'altra bozza") }
		]);
	});

	it('lets a recipe have the id of an ingredient', () => {
		expect(errorsOf({ recipe: recipe({ title: 'Pesto' }), ingredients: [] })).toEqual([]);
	});
});

describe('recipe with its new ingredients', () => {
	it('reports the errors of both at once, naming the entry', () => {
		const addition = {
			recipe: using(['Peperoncino', 'Burro'], { index_title: 'Altro' }),
			ingredients: [ingredient(), ingredient({ name: 'Burro', allergens: ['milk', 'milk'] })]
		};
		expect(errorsOf(addition)).toEqual([
			{ field: 'index_title', message: expect.any(String) },
			{
				field: 'new_ingredients',
				entry: { number: 2, field: 'allergens' },
				message: `Burro: ${repeated}`
			}
		]);
	});

	it('links a name already used to the line where it is written', () => {
		const addition = { recipe: using(['LIMONE']), ingredients: [ingredient({ name: 'LIMONE' })] };
		expect(errorsOf(addition)).toEqual([
			{
				field: 'ingredients',
				entry: { number: 2, field: 'ingredient' },
				message: expect.stringContaining('"LIMONE"')
			}
		]);
	});

	it('says on a retry that a new ingredient was just added by someone else', () => {
		const addition = { recipe: using(['Aglio']), ingredients: [ingredient({ name: 'Aglio' })] };
		expect(errorsOf(addition, existing, new Set())).toEqual([
			{
				message: '"Aglio" è appena stato aggiunto da qualcun altro: salva di nuovo per usarlo.'
			}
		]);
	});
});

describe('an edit', () => {
	const taken = { ...existing, recipeExists: true, recipeVersion: 1 };
	const edited = (o: Partial<RecipeDraft>) => ({
		recipe: recipe(o),
		ingredients: [],
		editing: 'torta'
	});

	it('keeps the id of the recipe, whatever recipe has the id of the title', () => {
		for (const title of ['Torta', 'Pasta']) {
			const result = checkAddition(edited({ title }), taken);
			expect(result.ok && result.rows.recipes, title).toMatchObject([{ id: 'torta', title }]);
		}
	});

	it('follows the other rules of an addition', () => {
		expect(errorsOf(edited({ title: '!!!' }), taken)).toMatchObject([{ field: 'title' }]);
		expect(errorsOf(edited({ title: 'Torta', index_title: 'limone' }), taken)).toMatchObject([
			{ field: 'index_title' }
		]);
		const r = using(['Aglio', 'Peperoncino'], { title: 'Torta' });
		const ingredients = [ingredient({ name: 'Aglio' }), ingredient()];
		expect(errorsOf({ recipe: r, ingredients, editing: 'torta' }, taken)).toEqual([
			{
				field: 'ingredients',
				entry: { number: 2, field: 'ingredient' },
				message: 'L\'id "aglio" esiste già: scegli un altro nome.'
			}
		]);
	});
});

describe('ingredient names are not confusable', () => {
	const state = {
		...existing,
		ingredients: [...existing.ingredients, { id: 'pane', name: 'Caffè' }]
	};
	const exists = (name: string) =>
		`Esiste già un ingrediente di nome "${name}": scegli un altro nome.`;

	it('refuses a new ingredient with the id of the name of another, alone or in a recipe', () => {
		expect(errorsOf({ ingredients: [ingredient({ name: 'Caffe' })] }, state)).toEqual([
			{ field: 'name', message: exists('Caffe') }
		]);
		const r = using(['Caffe']);
		const drafts = [ingredient({ name: 'Caffe' })];
		expect(errorsOf({ recipe: r, ingredients: drafts }, state).map((e) => e.message)).toEqual([
			exists('Caffe')
		]);
	});

	it('leaves the edited ingredient out, and keeps its id', () => {
		const edit = (name: string) => ({ ingredients: [ingredient({ name })], editing: 'aglio' });
		for (const name of ['AGLIO', 'Aglio rosso'])
			expect(checkAddition(edit(name), state)).toMatchObject({
				ok: true,
				rows: { ingredients: [{ id: 'aglio', name }] }
			});
		expect(errorsOf(edit('pesto'), state)).toEqual([{ field: 'name', message: exists('pesto') }]);
		expect(errorsOf(edit('Caffe'), state)).toEqual([{ field: 'name', message: exists('Caffe') }]);
		// The id of an ingredient whose name is another one.
		expect(errorsOf(edit('Agrume'), state)).toEqual([
			{ field: 'name', message: 'L\'id "agrume" esiste già: scegli un altro nome.' }
		]);
		expect(errorsOf(edit('!!!'), state).map((e) => 'field' in e && e.field)).toEqual(['name']);
	});
});
