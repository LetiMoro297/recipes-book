import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { importContent } from './import.ts';
import { rows, testDb, project } from './test-support.ts';

const { db } = await testDb();
const read = (path: string) => readFileSync(path, 'utf8');
const templates = {
	recipe: read('content/templates/recipe.yaml'),
	ingredient: read('content/templates/ingredient.yaml')
};

// `project()` writes lists with the entries `verdura`, `primo` and `g`, not the real list files.
const copied = (extra: Record<string, string | null> = {}) =>
	project({
		'content/recipes/pasta.yaml': null,
		'content/ingredients/pomodoro.yaml': null,
		'content/recipes/ricetta-esempio.yaml': templates.recipe,
		'content/ingredients/ingrediente-esempio.yaml': templates.ingredient,
		...extra
	});

describe('templates', () => {
	it('import when copied under the ids the recipe template uses', async () => {
		expect(await importContent(db, copied())).toEqual({
			ok: true,
			alreadyLoaded: false,
			recipes: 1,
			ingredients: 1
		});
	});

	it('explain every field', () => {
		const text = templates.recipe + templates.ingredient;
		const names = [
			...['name', 'category', 'cost', 'diet', 'description', 'months', 'origin', 'allergens'],
			...['title', 'index_title', 'servings', 'prep_minutes', 'cook_minutes', 'difficulty'],
			...['course', 'source', 'link'],
			...['notes', 'tools', 'ingredients', 'steps', 'ingredient', 'quantity', 'unit', 'note'],
			...['group', 'text']
		];
		for (const field of names) expect(text, field).toMatch(new RegExp(`^[# -]*${field}:`, 'm'));
	});

	const paragraphs = (kind: keyof typeof templates) => templates[kind].split('\n\n');
	// The comment of a field: its paragraph or, for a recipe line field, its entry in the list.
	const comment = (kind: keyof typeof templates, field: string) =>
		templates[kind].match(new RegExp(`^#   ${field} .*(\n# {4,}.*)*`, 'm'))?.[0] ??
		paragraphs(kind).find((p) => new RegExp(`^(# )?${field}:`, 'm').test(p));

	it.each([
		['ingredient', 'Fixed code', ['cost', 'diet', 'origin', 'allergens']],
		['ingredient', 'Id', ['category']],
		['ingredient', 'Italian text', ['name', 'description']],
		['recipe', 'Id', ['course', 'tools', 'ingredient', 'unit']],
		['recipe', 'Italian text', ['title', 'index_title', 'description', 'source', 'notes']],
		['recipe', 'Italian text', ['note', 'group']]
	] as const)('mark in the %s template the kind %s', (kind, label, fields) => {
		for (const field of fields)
			expect(comment(kind, field), field).toMatch(new RegExp(`\\b${label}\\b`));
	});

	it('mark the step text and group as Italian text', () => {
		expect(comment('recipe', 'steps')).toMatch(/step `text` and `group` are\n# Italian text/);
	});

	it('explain at the top the kinds they use', () => {
		for (const [kind, labels] of [
			['ingredient', ['Fixed code', 'Id', 'Italian text']],
			['recipe', ['Id', 'Italian text']]
		] as const)
			for (const label of labels) expect(paragraphs(kind)[0]).toContain(`# - ${label}: `);
	});

	it('name the photo place in a content folder, never the removed data/photos', () => {
		for (const [text, kind] of [
			[templates.recipe, 'recipes'],
			[templates.ingredient, 'ingredients']
		] as const) {
			expect(text).toContain(`photos/${kind}/<id>.webp of the content folder`);
			expect(text).not.toContain('data/photos');
		}
	});

	it('import with the index title example uncommented', async () => {
		const recipe = templates.recipe.replace('# index_title: esempio', 'index_title: esempio');
		expect(recipe).not.toBe(templates.recipe);
		const dirs = copied({ 'content/recipes/ricetta-esempio.yaml': recipe });
		expect(await importContent(db, dirs)).toEqual({
			ok: true,
			alreadyLoaded: false,
			recipes: 1,
			ingredients: 1
		});
	});

	it('import with the ingredient description example uncommented', async () => {
		const ingredient = templates.ingredient.replace(/^# (?=description:)/m, '');
		const dirs = copied({ 'content/ingredients/ingrediente-esempio.yaml': ingredient });
		expect(await importContent(db, dirs)).toMatchObject({ ok: true, ingredients: 1 });
		expect(await rows(db, 'select description from ingredient')).toEqual([
			{ description: 'A short note about the ingredient.' }
		]);
	});

	it('import with the group examples uncommented', async () => {
		const [head, grouped] = templates.recipe.split('\n# steps:\n');
		const recipe =
			head.replace(/^steps:\n( {2}- .*\n)+/m, '').replace('# group: Impasto', 'group: Impasto') +
			'\nsteps:\n' +
			grouped.replace(/^# /gm, '');
		const dirs = copied({ 'content/recipes/ricetta-esempio.yaml': recipe });
		expect(await importContent(db, dirs)).toEqual({
			ok: true,
			alreadyLoaded: false,
			recipes: 1,
			ingredients: 1
		});
		const groups = async (table: string) =>
			(await rows(db, `select group_name from ${table} order by position`)).map(
				(r) => r.group_name
			);
		expect(await groups('recipe_ingredient')).toEqual(['Impasto']);
		expect(await groups('recipe_step')).toEqual(['Preparazione', 'Cottura']);
	});

	it('are not read by the import', async () => {
		const dirs = copied({
			'content/recipes/ricetta-esempio.yaml': null,
			'content/ingredients/ingrediente-esempio.yaml': null,
			'content/templates/recipe.yaml': templates.recipe,
			'content/templates/ingredient.yaml': templates.ingredient
		});
		expect(await importContent(db, dirs)).toEqual({
			ok: true,
			alreadyLoaded: false,
			recipes: 0,
			ingredients: 0
		});
	});
});
