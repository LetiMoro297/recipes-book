import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { importContent } from './import.ts';
import { migratedDb, project } from './test-support.ts';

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
		expect(await importContent(migratedDb(), copied())).toEqual({
			ok: true,
			recipes: 1,
			ingredients: 1
		});
	});

	it('explain every field', () => {
		const text = templates.recipe + templates.ingredient;
		const names = [
			...['name', 'category', 'cost', 'diet', 'description', 'months', 'origin', 'allergens'],
			...['title', 'index_title', 'servings', 'prep_minutes', 'cook_minutes', 'difficulty'],
			...['course', 'source'],
			...['notes', 'tools', 'ingredients', 'steps', 'ingredient', 'quantity', 'unit', 'note']
		];
		for (const field of names) expect(text, field).toMatch(new RegExp(`^[# -]*${field}:`, 'm'));
	});

	it('name the photo place in content/photos, never data/photos', () => {
		const texts = [
			[templates.recipe, 'recipes'],
			[templates.ingredient, 'ingredients'],
			[read('content/ingredients/pasta.yaml'), 'ingredients'],
			[read('content/ingredients/olio.yaml'), 'ingredients']
		] as const;
		for (const [text, kind] of texts) {
			expect(text).toContain(`content/photos/${kind}/<id>.`);
			expect(text).not.toContain('data/photos');
		}
	});

	it('import with the index title example uncommented', async () => {
		const recipe = templates.recipe.replace('# index_title: esempio', 'index_title: esempio');
		expect(recipe).not.toBe(templates.recipe);
		const dirs = copied({ 'content/recipes/ricetta-esempio.yaml': recipe });
		expect(await importContent(migratedDb(), dirs)).toEqual({
			ok: true,
			recipes: 1,
			ingredients: 1
		});
	});

	it('are not read by the import', async () => {
		const dirs = copied({
			'content/recipes/ricetta-esempio.yaml': null,
			'content/ingredients/ingrediente-esempio.yaml': null,
			'content/templates/recipe.yaml': templates.recipe,
			'content/templates/ingredient.yaml': templates.ingredient
		});
		expect(await importContent(migratedDb(), dirs)).toEqual({
			ok: true,
			recipes: 0,
			ingredients: 0
		});
	});
});

it('has the list files, the templates and the two folders in the repository', () => {
	const paths = ['ingredient-categories.yaml', 'courses.yaml', 'tools.yaml', 'units.yaml'];
	paths.push('templates/recipe.yaml', 'templates/ingredient.yaml', 'recipes', 'ingredients');
	for (const path of paths) expect(existsSync(`content/${path}`), path).toBe(true);
});
