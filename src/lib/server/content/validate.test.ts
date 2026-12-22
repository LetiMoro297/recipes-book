import { describe, expect, it } from 'vitest';
import { indexKey, indexLetter } from '../../index-key.ts';
import { expectErrors, ingredientWith, recipeLines, recipeWith, snap, y } from './test-support.ts';
import { validate } from './validate.ts';

const R = 'content/recipes/pasta.yaml';
const I = 'content/ingredients/pomodoro.yaml';
const ok = (...args: Parameters<typeof snap>) => {
	const r = validate(snap(...args));
	expect(r.errors).toEqual([]);
	return r.content!;
};
const errorsOf = (...args: Parameters<typeof snap>) => validate(snap(...args)).errors;

describe('list files', () => {
	it('keeps the order of the entries', () => {
		expect(ok().courses).toEqual([
			{ id: 'primo', name: 'Primo' },
			{ id: 'dolce', name: 'Dolce' }
		]);
	});

	it.each([
		['a mapping', y('id: g', 'name: g'), 1, 'must be a list'],
		['an empty list', y('[]'), 1, 'at least one'],
		['an entry that is not a mapping', y('- g'), 1, 'mapping'],
		['an invalid id', y('- {id: Grammo, name: Grammo}'), 1, 'valid id'],
		['a missing name', y('- {id: g}'), 1, "missing required field 'name'"],
		['an unknown field', y('- id: g', '  name: g', '  colour: red'), 3, "unknown field 'colour'"],
		['an empty plural', y('- {id: g, name: g, plural: ""}'), 1, 'plural'],
		['a blank plural', y('- {id: g, name: g, plural: "  "}'), 1, 'plural'],
		['a plural that is a number', y('- {id: g, name: g, plural: 3}'), 1, 'plural'],
		['a repeated id', y('- {id: g, name: g}', '- {id: g, name: gr}'), 2, 'repeats the id'],
		[
			'a repeated name',
			y('- {id: g, name: Grammo}', '- {id: gr, name: grammo}'),
			2,
			'repeats the name'
		],
		['a syntax error', y('- {id: g, name: g'), 2, '']
	])('reports %s', (_, units, line, word) => {
		expectErrors(errorsOf({ lists: { units } }), ['content/units.yaml', line, word]);
	});
});

describe('unit plurals', () => {
	it('reads the plural of a unit, trimmed', () => {
		expect(ok({ lists: { units: y('- {id: s, name: s, plural: " ss "}', '- {id: g, name: g}') } }).units).toEqual([
			{ id: 's', name: 's', plural: 'ss' },
			{ id: 'g', name: 'g' }
		]);
	});

	it('reports a plural in another list as an unknown field', () => {
		expectErrors(errorsOf({ lists: { tools: y('- {id: forno, name: Forno, plural: forni}') } }), [
			'content/tools.yaml',
			1,
			"unknown field 'plural'"
		]);
	});
});

describe('YAML', () => {
	it('reports a syntax error with the line of the parser', () => {
		expectErrors(errorsOf({ ingredients: { pomodoro: y('name: "Pomodoro', 'cost: low') } }), [
			I,
			3,
			'quote'
		]);
	});

	it('reports a repeated key', () => {
		expectErrors(errorsOf({ ingredients: { pomodoro: ingredientWith() + 'cost: high\n' } }), [
			I,
			5,
			'unique'
		]);
	});

	it.each([
		['empty', ''],
		['only comments', '# nothing\n']
	])('reports a file that is %s', (_, text) => {
		expectErrors(errorsOf({ ingredients: { pomodoro: text } }), [I, undefined, 'empty']);
	});

	it('reports a top level that is not a mapping', () => {
		expectErrors(errorsOf({ ingredients: { pomodoro: y('- name: Pomodoro') } }), [I, 1, 'mapping']);
	});

	it('reads NO as the text Norway, not as a boolean', () => {
		expect(
			ok({ ingredients: { pomodoro: ingredientWith('origin: [NO, IT]') } }).ingredients[0].origin
		).toEqual(['NO', 'IT']);
	});
});

describe('ingredient file', () => {
	it('reads a complete ingredient', () => {
		const text = y(
			'name:   Mozzarella ',
			'category: latticini',
			'cost: medium',
			'diet: vegetarian',
			'description: Fresca',
			'months: [6, 7, 8]',
			'origin: [IT, ES]',
			'allergens: [milk]'
		);
		expect(ok({ ingredients: { mozzarella: text }, recipes: {} }).ingredients).toEqual([
			{
				id: 'mozzarella',
				name: 'Mozzarella',
				categoryId: 'latticini',
				cost: 'medium',
				diet: 'vegetarian',
				description: 'Fresca',
				months: [6, 7, 8],
				origin: ['IT', 'ES'],
				allergens: ['milk']
			}
		]);
	});

	it('reads a minimal ingredient', () => {
		expect(ok().ingredients[0]).toEqual({
			id: 'pomodoro',
			name: 'Pomodoro',
			categoryId: 'verdura',
			cost: 'low',
			diet: 'vegan',
			description: undefined,
			months: [],
			origin: [],
			allergens: []
		});
	});

	it.each([
		['an unknown field name', ingredientWith('costo: low'), 5, "unknown field 'costo'"],
		[
			'a missing field',
			y('name: Pomodoro', 'category: verdura', 'diet: vegan'),
			1,
			"missing required field 'cost'"
		],
		['a cost outside the values', ingredientWith('cost: cheap'), 3, 'one of low, medium, high'],
		['a diet outside the values', ingredientWith('diet: raw'), 4, 'one of vegan'],
		['an allergen outside the values', ingredientWith('allergens: [pollen]'), 5, 'pollen'],
		['an unknown category', ingredientWith('category: verdure'), 2, "unknown id 'verdure'"],
		['an empty description', ingredientWith('description:'), 5, 'remove the field'],
		['an empty text description', ingredientWith('description: "  "'), 5, 'remove the field'],
		['empty months', ingredientWith('months: []'), 5, 'remove the field'],
		['a month out of range', ingredientWith('months: [1, 13]'), 5, 'between 1 and 12'],
		['a month that is a text', ingredientWith('months: [june]'), 5, 'whole number'],
		['a name that is a number', ingredientWith('name: 42'), 1, 'quotes'],
		['a name that is a list', ingredientWith('name: [a]'), 1, 'not a list'],
		['months that is not a list', ingredientWith('months: 6'), 5, 'must be a list'],
		['a repeated country', ingredientWith('origin: [IT, IT]'), 5, 'repeats']
	])('reports %s', (_, text, line, word) => {
		expectErrors(errorsOf({ ingredients: { pomodoro: text } }), [I, line, word]);
	});

	it('reports a repeated item on the line of the second occurrence', () => {
		const text = ingredientWith('months:\n  - 5\n  - 5', 'origin:\n  - IT\n  - IT');
		expectErrors(
			errorsOf({ ingredients: { pomodoro: text } }),
			[I, 7, 'repeats'],
			[I, 10, 'repeats']
		);
		expectErrors(
			errorsOf({ ingredients: { pomodoro: ingredientWith('allergens:\n  - milk\n  - milk') } }),
			[I, 7, 'repeats']
		);
	});

	it('accepts real country codes and rejects the others', () => {
		expect(
			ok({ ingredients: { pomodoro: ingredientWith('origin: [IT, FR, GB]') } }).ingredients[0]
				.origin
		).toEqual(['IT', 'FR', 'GB']);
		for (const [code, word] of [
			['XX', 'alpha-2'],
			['UK', 'GB'],
			['it', 'capital letters'],
			['ITA', 'alpha-2']
		]) {
			expectErrors(errorsOf({ ingredients: { pomodoro: ingredientWith(`origin: [${code}]`) } }), [
				I,
				5,
				word
			]);
		}
	});
});

describe('recipe file', () => {
	it('reads a complete recipe', () => {
		const text = y(
			'title: Pasta al pomodoro',
			'index_title: al pomodoro',
			'description: Semplice',
			'servings: 4',
			'prep_minutes: 10',
			'cook_minutes: 15',
			'difficulty: 2',
			'course: primo',
			'source: Nonna',
			'notes: Salare',
			'tools: [pentola, forno]',
			'ingredients:',
			'  - ingredient: pomodoro',
			'    quantity: 0.5',
			'    unit: g',
			'    note: maturo',
			'  - ingredient: pomodoro',
			'    quantity: 2',
			'  - ingredient: pomodoro',
			'steps:',
			'  - Bollire',
			'  - Servire'
		);
		const { recipes } = ok({
			lists: { tools: y('- {id: pentola, name: Pentola}', '- {id: forno, name: Forno}') },
			recipes: { pasta: text }
		});
		expect(recipes).toEqual([
			{
				id: 'pasta',
				title: 'Pasta al pomodoro',
				indexTitle: 'al pomodoro',
				description: 'Semplice',
				servings: 4,
				prepMinutes: 10,
				cookMinutes: 15,
				difficulty: 2,
				courseId: 'primo',
				source: 'Nonna',
				notes: 'Salare',
				tools: ['pentola', 'forno'],
				lines: [
					{ ingredientId: 'pomodoro', quantity: 0.5, unitId: 'g', note: 'maturo' },
					{ ingredientId: 'pomodoro', quantity: 2, unitId: undefined, note: undefined },
					{ ingredientId: 'pomodoro', quantity: undefined, unitId: undefined, note: undefined }
				],
				steps: [{ text: 'Bollire' }, { text: 'Servire' }]
			}
		]);
	});

	it('reads a minimal recipe', () => {
		const [r] = ok().recipes;
		expect(r).toMatchObject({
			indexTitle: undefined,
			cookMinutes: undefined,
			source: undefined,
			notes: undefined,
			tools: []
		});
		expect(r.lines).toHaveLength(1);
		expect(r.steps).toEqual([{ text: 'Cuocere' }]);
	});

	it('trims texts and keeps the inner line breaks of a block', () => {
		const text = recipeWith('title: "  Pasta  "', 'steps:\n  - |\n    Uno\n    due\n');
		const [r] = ok({ recipes: { pasta: text } }).recipes;
		expect(r.title).toBe('Pasta');
		expect(r.steps).toEqual([{ text: 'Uno\ndue' }]);
	});

	it('accepts 4.0 as a whole number and the same ingredient twice', () => {
		const text = recipeWith(
			'servings: 4.0',
			'ingredients:\n  - ingredient: pomodoro\n  - ingredient: pomodoro'
		);
		expect(ok({ recipes: { pasta: text } }).recipes[0].servings).toBe(4);
	});

	it.each([
		['servings 0', 'servings: 0', 3, 'at least 1'],
		['servings 2.5', 'servings: 2.5', 3, 'whole number'],
		['servings as a text', 'servings: "4"', 3, 'whole number'],
		['difficulty 6', 'difficulty: 6', 5, 'between 1 and 5'],
		['negative prep_minutes', 'prep_minutes: -5', 4, 'at least 0'],
		['negative cook_minutes', 'cook_minutes: -1', 11, 'at least 0'],
		['an unknown course', 'course: primi', 6, "unknown id 'primi'"],
		['an unknown tool', 'tools: [forn]', 11, "unknown id 'forn'"],
		['a repeated tool', 'tools:\n  - forno\n  - forno', 13, 'repeats'],
		['a number as a text', 'title: 12', 1, 'quotes'],
		['an empty source', 'source:', 11, 'remove the field'],
		['an empty list of tools', 'tools: []', 11, 'remove the field']
	])('reports %s', (_, change, line, word) => {
		expectErrors(errorsOf({ recipes: { pasta: recipeWith(change) } }), [R, line, word]);
	});

	it('reports a typo in a field name and the missing field', () => {
		const text = recipeWith().replace('servings:', 'serving:');
		expectErrors(
			errorsOf({ recipes: { pasta: text } }),
			[R, 1, "missing required field 'servings'"],
			[R, 3, "unknown field 'serving'"]
		);
	});

	const withLine = (...rest: string[]) =>
		recipeWith(
			['ingredients:', '  - ingredient: pomodoro', ...rest.map((l) => `    ${l}`)].join('\n')
		);

	it.each([
		['a text quantity', withLine('quantity: 1/2'), 9, 'not a text'],
		['a zero quantity', withLine('quantity: 0'), 9, 'greater than 0'],
		['a negative quantity', withLine('quantity: -1'), 9, 'greater than 0'],
		['an infinite quantity', withLine('quantity: .inf'), 9, 'finite'],
		['a unit without quantity', withLine('unit: g'), 9, 'needs a quantity'],
		['an unknown unit', withLine('quantity: 1', 'unit: grammi'), 10, "unknown id 'grammi'"],
		['an empty note', withLine('note: ""'), 9, 'remove the field'],
		[
			'an unknown ingredient',
			recipeWith('ingredients:\n  - ingredient: pomodoro2'),
			8,
			'a file in content/ingredients/'
		],
		['no ingredient lines', recipeWith('ingredients: []'), 7, 'at least one'],
		[
			'an ingredient line that is not a mapping',
			recipeWith('ingredients:\n  - pomodoro'),
			8,
			'mapping'
		],
		['an empty list of steps', recipeWith('steps: []'), 9, 'at least one'],
		['a blank step', recipeWith('steps: ["  "]'), 9, 'not empty'],
		[
			'an unquoted colon in a step',
			recipeWith('steps:\n  - Mescolare: poi aggiungere il sale'),
			10,
			'quotes'
		]
	])('reports %s', (_, text, line, word) => {
		expectErrors(errorsOf({ recipes: { pasta: text } }), [R, line, word]);
	});

	it('reports a recipe without steps field', () => {
		const text = y(...recipeLines.slice(0, 8));
		expectErrors(errorsOf({ recipes: { pasta: text } }), [R, 1, "missing required field 'steps'"]);
	});

	it('does not require a unique title', () => {
		const text = recipeWith();
		expect(ok({ recipes: { pasta: text, pizza: text } }).recipes).toHaveLength(2);
	});
});

describe('groups', () => {
	const lines = (...groups: string[]) =>
		'ingredients:\n' + groups.map((g) => `  - {ingredient: pomodoro, ${g}}`).join('\n');
	const steps = (...entries: string[]) =>
		'steps:\n' + entries.map((e) => `  - ${e}`).join('\n');
	const read = (...changes: string[]) => ok({ recipes: { pasta: recipeWith(...changes) } }).recipes[0];
	const errors = (...changes: string[]) => errorsOf({ recipes: { pasta: recipeWith(...changes) } });

	it('reads grouped lines in order, the same ingredient in two groups, the group trimmed', () => {
		const r = read(
			lines('quantity: 2, group: "  Impasto "', 'group: Impasto', 'quantity: 1, group: Crema')
		);
		expect(r.lines).toMatchObject([
			{ ingredientId: 'pomodoro', quantity: 2, group: 'Impasto' },
			{ ingredientId: 'pomodoro', group: 'Impasto' },
			{ ingredientId: 'pomodoro', quantity: 1, group: 'Crema' }
		]);
	});

	it('reads lines and plain steps without groups', () => {
		const r = read(steps("Bollire l'acqua.", 'Scolare la pasta.'));
		expect(r.lines[0].group).toBeUndefined();
		expect(r.steps).toEqual([{ text: "Bollire l'acqua." }, { text: 'Scolare la pasta.' }]);
	});

	it('reads grouped steps in order, case-sensitive', () => {
		const r = read(
			steps(
				'{group: Impasto, text: Impastare.}',
				'{group: Cottura, text: Infornare.}',
				'{group: impasto, text: Spolverare.}'
			)
		);
		expect(r.steps).toEqual([
			{ group: 'Impasto', text: 'Impastare.' },
			{ group: 'Cottura', text: 'Infornare.' },
			{ group: 'impasto', text: 'Spolverare.' }
		]);
	});

	it('accepts groups on one side only, and different names for lines and steps', () => {
		ok({
			recipes: {
				pasta: recipeWith(lines('group: Impasto', 'group: Crema')),
				pizza: recipeWith(steps('{group: Preparazione, text: A.}', '{group: Cottura, text: B.}')),
				torta: recipeWith(
					lines('group: Impasto', 'group: Crema'),
					steps('{group: Preparazione, text: A.}', '{group: Cottura, text: B.}')
				)
			}
		});
	});

	it('reports an ungrouped line among grouped ones', () => {
		expectErrors(errors(lines('group: A', 'note: x', 'group: A')), [R, 9, 'every line needs one']);
	});

	it('reports a plain step among grouped ones', () => {
		expectErrors(errors(steps('{group: Impasto, text: Impastare.}', 'Infornare.')), [
			R,
			11,
			'every step is written with group and text'
		]);
	});

	it('reports a step mapping with a missing field', () => {
		expectErrors(
			errors(steps('{group: Impasto}', '{text: Infornare.}')),
			[R, 10, "missing required field 'text'"],
			[R, 11, "missing required field 'group'"]
		);
	});

	it('reports an empty group on a line and on a step', () => {
		expectErrors(
			errors(lines('group: "  "'), 'steps:\n  - group:\n    text: Impastare.'),
			[R, 8, 'remove the field'],
			[R, 10, 'not empty']
		);
	});

	it('reports an unknown field in a step', () => {
		expectErrors(errors(steps('{group: Impasto, text: Impastare., nota: piano}')), [
			R,
			10,
			"unknown field 'nota'"
		]);
	});
});

describe('index title', () => {
	const T = 'content/recipes/torta.yaml';
	const withIndex = (title: string, index: string) =>
		recipeWith(`title: ${title}`, `index_title: ${index}`);

	it('reports an index title that is not a part of the title, on its line', () => {
		expectErrors(
			errorsOf({ recipes: { pasta: withIndex('Pasta aglio e olio', 'aglio olio') } }),
			[R, 11, "is not a part of the title 'Pasta aglio e olio'"]
		);
	});

	it('reports an index title that differs in case or accents', () => {
		expectErrors(
			errorsOf({
				recipes: {
					pasta: withIndex('Pasta aglio e olio', 'Aglio e olio'),
					torta: withIndex('Torta al caffè', 'caffe')
				}
			}),
			[R, 11, 'is not a part of the title'],
			[T, 11, 'is not a part of the title']
		);
	});

	it('reports a title that does not start with a letter, on the title line', () => {
		expectErrors(errorsOf({ recipes: { pasta: recipeWith('title: 4 formaggi') } }), [
			R,
			1,
			'must start with a letter'
		]);
	});

	it('reports an index title that starts with a digit, and nothing on the title', () => {
		expectErrors(errorsOf({ recipes: { pasta: withIndex('Pizza 4 formaggi', '4 formaggi') } }), [
			R,
			11,
			'must start with a letter'
		]);
	});

	it('reports a wrong index title once, without the letter check', () => {
		expectErrors(errorsOf({ recipes: { pasta: withIndex('Pasta', '4 stagioni') } }), [
			R,
			11,
			'is not a part of the title'
		]);
	});

	it.each([
		['«Carbonara» della nonna', '"«Carbonara» della nonna"'],
		['(Quasi) carbonara', '(Quasi) carbonara'],
		["'Nduja e patate", '"\'Nduja e patate"'],
		['Œufs en meurette', 'Œufs en meurette']
	])('reports the title %s, which does not start with a letter', (_, title) => {
		expectErrors(errorsOf({ recipes: { pasta: recipeWith(`title: ${title}`) } }), [
			R,
			1,
			'must start with a letter'
		]);
	});

	it('accepts numbers written in words, and an index title that fixes the first character', () => {
		const { recipes } = ok({
			recipes: {
				pasta: recipeWith('title: Quattro formaggi'),
				torta: withIndex('"«Carbonara» della nonna"', 'Carbonara')
			}
		});
		expect(recipes.map((r) => indexLetter(indexKey(r.title, r.indexTitle)))).toEqual(['Q', 'C']);
	});

	it('accepts accented first letters, with and without index title', () => {
		const { recipes } = ok({
			recipes: {
				pasta: recipeWith('title: Éclair al caffè'),
				torta: withIndex('Torta Ópera', 'Ópera')
			}
		});
		expect(recipes.map((r) => indexLetter(indexKey(r.title, r.indexTitle)))).toEqual(['E', 'O']);
	});

	it('accepts the whole title as index title', () => {
		const { recipes } = ok({ recipes: { pasta: withIndex('Risotto', 'Risotto') } });
		expect(recipes[0].indexTitle).toBe('Risotto');
	});

	it('trims the index title', () => {
		const { recipes } = ok({
			recipes: { pasta: withIndex('Pasta aglio e olio', '"  aglio e olio  "') }
		});
		expect(recipes[0].indexTitle).toBe('aglio e olio');
	});

	it.each([
		['no value', 'index_title:'],
		['blank', 'index_title: "  "']
	])('reports an index title with %s, on its line', (_, change) => {
		expectErrors(errorsOf({ recipes: { pasta: recipeWith(change) } }), [
			R,
			11,
			'remove the field or give it a value'
		]);
	});
});

describe('cross-file rules', () => {
	it('reports the unknown ingredient on the line of its item', () => {
		const text = recipeWith(
			'ingredients:\n  - ingredient: pomodoro\n  - ingredient: pomodoro\n  - ingredient: basilico'
		);
		expectErrors(errorsOf({ recipes: { pasta: text } }), [R, 10, "unknown id 'basilico'"]);
	});

	it('does not report a reference to an ingredient whose file is broken', () => {
		expectErrors(errorsOf({ ingredients: { pomodoro: y('name: [') } }), [I, 2, 'sequence']);
	});

	it('does not check references into a broken list', () => {
		const errors = errorsOf({
			lists: { courses: y('- {id: primo}') },
			recipes: { pasta: recipeWith('course: dolce') }
		});
		expectErrors(errors, ['content/courses.yaml', 1, 'name']);
	});

	it('reports two ingredients with the same name ignoring case on the second', () => {
		const errors = errorsOf({
			ingredients: { aaa: ingredientWith('name: Uova'), bbb: ingredientWith('name: uova') },
			recipes: {}
		});
		expectErrors(errors, ['content/ingredients/bbb.yaml', 1, 'content/ingredients/aaa.yaml']);
	});

	it('reports a duplicate name on the second file, even when that file has another error', () => {
		const errors = errorsOf({
			ingredients: {
				aaa: ingredientWith('name: Uova'),
				bbb: ingredientWith('name: uova', 'cost: cheap')
			},
			recipes: {}
		});
		expectErrors(
			errors,
			['content/ingredients/bbb.yaml', 1, 'content/ingredients/aaa.yaml'],
			['content/ingredients/bbb.yaml', 3, 'one of low, medium, high']
		);
	});

	it('reports a duplicate name on the second file, when the first file has another error', () => {
		const errors = errorsOf({
			ingredients: {
				aaa: ingredientWith('name: Uova', 'cost: cheap'),
				bbb: ingredientWith('name: uova')
			},
			recipes: {}
		});
		expectErrors(
			errors,
			['content/ingredients/aaa.yaml', 3, 'one of low, medium, high'],
			['content/ingredients/bbb.yaml', 1, 'content/ingredients/aaa.yaml']
		);
	});

	it('does not compare an invalid name', () => {
		const errors = errorsOf({
			ingredients: { aaa: ingredientWith('name:'), bbb: ingredientWith('name:') },
			recipes: {}
		});
		expectErrors(
			errors,
			['content/ingredients/aaa.yaml', 1, 'not empty'],
			['content/ingredients/bbb.yaml', 1, 'not empty']
		);
	});

	it('reports all the errors of all the files at once', () => {
		const errors = errorsOf({
			recipes: { pasta: recipeWith('course: primi', 'title:') },
			ingredients: { pomodoro: ingredientWith('cost: cheap') }
		});
		expectErrors(errors, [I, 3, 'cost'], [R, 1, 'title'], [R, 6, 'primi']);
	});

	it('has no content when there is an error', () => {
		expect(validate(snap({ ingredients: { pomodoro: '' } })).content).toBeUndefined();
	});

	it('accepts an unused list entry and an unused ingredient', () => {
		expect(validate(snap({ recipes: {} })).errors).toEqual([]);
	});
});

describe('photos', () => {
	const P = 'content/photos';
	const withPhotos = (photos: { recipes?: string[]; ingredients?: string[] }) =>
		validate(snap({ photos }));
	const file = (path: string, target: string, inbox: boolean) => ({ path, target, inbox });

	it('sets the photo of the matching id to <id>.webp, whatever the extension', () => {
		for (const name of ['pasta.jpg', 'pasta.jpeg', 'pasta.png', 'pasta.webp', 'pasta.JPG']) {
			expect(withPhotos({ recipes: [name] }).content!.recipes[0].photo).toBe('pasta.webp');
		}
		expect(withPhotos({ ingredients: ['pomodoro.jpg'] }).content!.ingredients[0].photo).toBe(
			'pomodoro.webp'
		);
		expect(withPhotos({}).content!.recipes[0].photo).toBeUndefined();
	});

	it('lists the photo files that passed the checks, and only those', () => {
		const { photoFiles } = withPhotos({ recipes: ['pasta.jpg'], ingredients: ['pomodoro.png'] });
		expect(photoFiles).toEqual([
			file(`${P}/recipes/pasta.jpg`, `${P}/recipes/pasta.webp`, false),
			file(`${P}/ingredients/pomodoro.png`, `${P}/ingredients/pomodoro.webp`, false)
		]);
		expect(withPhotos({ recipes: ['carbonara.jpg'] }).photoFiles).toEqual([]);
	});

	it('reports a photo with no matching id', () => {
		expectErrors(withPhotos({ recipes: ['carbonara.jpg'] }).errors, [
			`${P}/recipes/carbonara.jpg`,
			undefined,
			'carbonara'
		]);
	});

	it('reports a photo of the other kind', () => {
		expectErrors(withPhotos({ ingredients: ['pasta.jpg'] }).errors, [
			`${P}/ingredients/pasta.jpg`,
			undefined,
			"'pasta'"
		]);
	});

	it.each([[['pasta.jpg', 'pasta.png']], [['pasta.jpg', 'pasta.jpeg']]])(
		'reports two photos of one id, naming both: %j',
		(names) => {
			expectErrors(withPhotos({ recipes: names }).errors, [
				`${P}/recipes/${names[1]}`,
				undefined,
				`${names[0]} and ${names[1]}`
			]);
		}
	);

	it.each(['pasta.heic', 'pasta.gif', 'pasta'])('reports the extension of %s', (name) => {
		expectErrors(withPhotos({ recipes: [name] }).errors, [
			`${P}/recipes/${name}`,
			undefined,
			'.jpg, .jpeg, .png, .webp'
		]);
	});
});

describe('photo inbox', () => {
	const IN = 'data/photos';
	const T = 'content/photos';
	const withInbox = (
		inbox: { recipes?: string[]; ingredients?: string[] },
		photos: { recipes?: string[]; ingredients?: string[] } = {}
	) => validate(snap({ inbox, photos }));

	it('takes the inbox photo as the photo of its id, to be shrunk into the photos folder', () => {
		const { errors, content, photoFiles } = withInbox({ recipes: ['pasta.jpg'] });
		expect(errors).toEqual([]);
		expect(content!.recipes[0].photo).toBe('pasta.webp');
		expect(photoFiles).toEqual([
			{ path: `${IN}/recipes/pasta.jpg`, target: `${T}/recipes/pasta.webp`, inbox: true }
		]);
	});

	it.each([
		['an orphan', { recipes: ['carbonara.jpg'] }, `${IN}/recipes/carbonara.jpg`, 'carbonara'],
		['of the other kind', { ingredients: ['pasta.jpg'] }, `${IN}/ingredients/pasta.jpg`, "'pasta'"],
		[
			'with a wrong extension',
			{ recipes: ['pasta.heic'] },
			`${IN}/recipes/pasta.heic`,
			'.jpg, .jpeg, .png, .webp'
		]
	])('reports %s photo', (_, inbox, path, word) => {
		expectErrors(withInbox(inbox).errors, [path, undefined, word]);
	});

	it('reports two inbox photos of one id, naming both', () => {
		expectErrors(withInbox({ recipes: ['pasta.jpg', 'pasta.png'] }).errors, [
			`${IN}/recipes/pasta.png`,
			undefined,
			'pasta.jpg and pasta.png'
		]);
	});

	it('reports an inbox photo and a tracked photo of another format for one id, naming both', () => {
		expectErrors(withInbox({ recipes: ['pasta.png'] }, { recipes: ['pasta.jpg'] }).errors, [
			`${IN}/recipes/pasta.png`,
			undefined,
			`two photos for 'pasta': ${IN}/recipes/pasta.png and ${T}/recipes/pasta.jpg`
		]);
	});

	it('accepts an inbox photo over a tracked WebP of its id, which it replaces', () => {
		const { errors, photoFiles } = withInbox({ recipes: ['pasta.png'] }, { recipes: ['pasta.webp'] });
		expect(errors).toEqual([]);
		expect(photoFiles).toEqual([
			{ path: `${IN}/recipes/pasta.png`, target: `${T}/recipes/pasta.webp`, inbox: true }
		]);
	});
});
