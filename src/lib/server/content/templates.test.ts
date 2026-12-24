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
