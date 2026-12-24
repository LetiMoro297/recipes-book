import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { emptyRecipeDraft } from '../../add-content/draft.ts';
import type { RecipeDraft } from '../../add-content/draft.ts';
import { readContent } from '../content/read.ts';
import { project, snap, y } from '../content/test-support.ts';
import { validate } from '../content/validate.ts';
import { ingredientToYaml, recipeToYaml } from './serialize.ts';

const recipe = (o: Partial<RecipeDraft> = {}): RecipeDraft => ({
	...emptyRecipeDraft(),
	title: 'Pasta al limone',
	description: 'Un primo veloce.',
	servings: 2,
	prep_minutes: 10,
	difficulty: 1,
	course: 'primo',
	tools: ['pentola'],
	ingredients: [{ ingredient: 'pasta', quantity: 200, unit: 'g' }, { ingredient: 'limone' }],
	steps: [{ text: 'Cuocere la pasta.' }],
	...o
});

/** The recipe as the import reads it, in a snapshot with `pasta` as ingredient. */
const imported = (text: string) => {
	const { content, errors } = validate(
		snap({
			lists: { tools: y('- {id: pentola, name: Pentola}') },
			recipes: { r: text },
			ingredients: {
				pasta: 'name: Pasta\ncategory: verdura\ncost: low\ndiet: vegan\n',
				limone: 'name: Limone\ncategory: verdura\ncost: low\ndiet: vegan\n'
			}
		})
	);
	expect(errors).toEqual([]);
	return content!.recipes[0];
};

describe('recipeToYaml', () => {
	it('writes the exact text, in template order', () => {
		expect(recipeToYaml(recipe())).toBe(
			y(
				'title: Pasta al limone',
				'description: Un primo veloce.',
				'servings: 2',
				'prep_minutes: 10',
				'difficulty: 1',
				'course: primo',
				'tools: [pentola]',
				'ingredients:',
				'  - ingredient: pasta',
				'    quantity: 200',
				'    unit: g',
				'  - ingredient: limone',
				'steps:',
				'  - Cuocere la pasta.'
			)
		);
	});

	it('quotes awkward texts so that they read back the same', () => {
		const draft = recipe({
			title: '"Quattro" formaggi',
			// The index key must start with a letter.
			index_title: 'formaggi',
			notes: '10',
			ingredients: [{ ingredient: 'pasta', note: 'Si conserva: due giorni' }],
			steps: [{ text: '- da fare' }, { text: 'yes' }, { text: 'Riga uno\nriga due' }]
		});
		const r = imported(recipeToYaml(draft));
		expect(r.title).toBe('"Quattro" formaggi');
		expect(r.notes).toBe('10');
		expect(r.lines[0].note).toBe('Si conserva: due giorni');
		expect(r.steps.map((s) => s.text)).toEqual(['- da fare', 'yes', 'Riga uno\nriga due']);
	});

	it('reads back to the draft values', () => {
		const r = imported(recipeToYaml(recipe({ index_title: ' limone ', cook_minutes: 0 })));
		expect(r).toMatchObject({
			title: 'Pasta al limone',
			indexTitle: 'limone',
			servings: 2,
			prepMinutes: 10,
			cookMinutes: 0,
			tools: ['pentola'],
			lines: [{ ingredientId: 'pasta', quantity: 200, unitId: 'g' }, { ingredientId: 'limone' }],
			steps: [{ text: 'Cuocere la pasta.' }]
		});
	});

	it('writes groups only for the grouped list', () => {
		const text = recipeToYaml(
			recipe({
				lines_grouped: true,
				ingredients: [
					{ ingredient: 'pasta', group: 'Base' },
					{ ingredient: 'limone', group: 'Condimento' }
				],
				steps: [{ text: 'Cuocere.', group: 'Cottura' }]
			})
		);
		const r = imported(text);
		expect(r.lines.map((l) => l.group)).toEqual(['Base', 'Condimento']);
		expect(text).toContain('steps:\n  - Cuocere.\n');
	});

	it('writes a grouped step without group as it is, and the import reports it', () => {
		const text = recipeToYaml(
			recipe({
				steps_grouped: true,
				steps: [{ text: 'Preparare.', group: 'Inizio' }, { text: 'Cuocere.' }]
			})
		);
		expect(text).toContain('  - group: Inizio\n    text: Preparare.\n  - Cuocere.\n');
		const { errors } = validate(snap({ recipes: { r: text } }));
		expect(errors.map((e) => e.message)).toContainEqual(expect.stringContaining('needs a group'));
	});

	it('writes cook_minutes 0 and skips a blank optional text', () => {
		const text = recipeToYaml(recipe({ cook_minutes: 0, source: '   ' }));
		expect(text).toContain('cook_minutes: 0\n');
		expect(text).not.toContain('source');
	});

	it('writes a link, and not a blank one', () => {
		expect(recipeToYaml(recipe({ link: 'https://example.com/pasta' }))).toContain(
			'link: https://example.com/pasta\n'
		);
		expect(recipeToYaml(recipe({ link: '  ' }))).not.toContain('link');
	});
});

describe('ingredientToYaml', () => {
	it('writes the exact text', () => {
		expect(
			ingredientToYaml({
				name: 'Limone',
				category: 'frutta',
				cost: 'low',
				diet: 'vegan',
				months: [11, 12],
				origin: ['IT'],
				allergens: []
			})
		).toBe(
			y(
				'name: Limone',
				'category: frutta',
				'cost: low',
				'diet: vegan',
				'months: [11, 12]',
				'origin: [IT]'
			)
		);
	});

	it('reads back to the draft values', () => {
		const draft = {
			name: ' Sedano ',
			category: 'verdura',
			cost: 'medium',
			diet: 'vegan',
			description: 'Croccante: fresco',
			months: [1, 2],
			origin: ['IT', 'ES'],
			allergens: ['celery']
		} as const;
		const { content, errors } = validate(
			snap({
				ingredients: {
					sedano: ingredientToYaml({
						...draft,
						months: [1, 2],
						origin: ['IT', 'ES'],
						allergens: ['celery']
					})
				},
				recipes: {}
			})
		);
		expect(errors).toEqual([]);
		expect(content!.ingredients[0]).toMatchObject({
			name: 'Sedano',
			categoryId: 'verdura',
			description: 'Croccante: fresco',
			months: [1, 2],
			origin: ['IT', 'ES'],
			allergens: ['celery']
		});
	});
});

it('the template example values, as drafts, serialize to files that import', async () => {
	const template = readFileSync('content/templates/recipe.yaml', 'utf8');
	expect(template).toContain('title: Ricetta di esempio');
	const dirs = project({
		'content/recipes/pasta.yaml': null,
		'content/ingredients/pomodoro.yaml': null,
		'content/ingredients/ingrediente-esempio.yaml': ingredientToYaml({
			name: 'Ingrediente di esempio',
			category: 'verdura',
			cost: 'low',
			diet: 'vegan',
			description: 'A short note about the ingredient.',
			months: [6, 7, 8],
			origin: ['IT', 'ES'],
			allergens: ['celery']
		}),
		'content/recipes/ricetta-esempio.yaml': recipeToYaml({
			...emptyRecipeDraft(),
			title: 'Ricetta di esempio',
			index_title: 'esempio',
			description: 'Una breve descrizione del piatto.',
			servings: 4,
			prep_minutes: 15,
			cook_minutes: 30,
			difficulty: 2,
			course: 'primo',
			source: 'Nonna Maria',
			link: 'https://example.com/ricetta',
			notes: 'Si conserva due giorni in frigorifero.',
			tools: ['forno'],
			lines_grouped: true,
			steps_grouped: true,
			ingredients: [
				{
					ingredient: 'ingrediente-esempio',
					quantity: 200,
					unit: 'g',
					note: 'tritato',
					group: 'Impasto'
				}
			],
			steps: [
				{ group: 'Preparazione', text: 'Preparare gli ingredienti.' },
				{ group: 'Cottura', text: 'Cuocere e servire.' }
			]
		})
	});
	const { snapshot, errors } = readContent(dirs.contentPath, dirs.photosPath);
	expect(errors).toEqual([]);
	const checked = validate(snapshot);
	expect(checked.errors).toEqual([]);
	expect([checked.content!.recipes.length, checked.content!.ingredients.length]).toEqual([1, 1]);
});
