import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tempDir } from '../db/temp-dir.ts';
import { importContent } from './import.ts';
import { dump, migratedDb, project } from './test-support.ts';

const read = (path: string) => readFileSync(path, 'utf8');
const listNames = ['ingredient-categories', 'courses', 'tools', 'units'];

describe('the content of the repository', () => {
	it('imports the starter lists, in order, and no recipe or ingredient', () => {
		const db = migratedDb();
		const result = importContent(db, { contentPath: 'content', photosPath: join(tempDir(), 'none') });
		expect(result).toEqual({ ok: true, recipes: 0, ingredients: 0 });
		const d = dump(db);
		const ids = (table: string) => d[table].map((r) => (r as { id: string }).id);
		expect(ids('ingredient_category')).toEqual([
			'carne',
			'pesce',
			'uova',
			'latticini',
			'verdura',
			'frutta',
			'legumi',
			'cereali',
			'frutta-secca',
			'erbe-e-spezie',
			'oli-e-condimenti',
			'zuccheri',
			'altro'
		]);
		expect(ids('course')).toEqual([
			'antipasto',
			'primo',
			'secondo',
			'contorno',
			'piatto-unico',
			'lievitato',
			'preparazione-base',
			'dolce'
		]);
		expect(ids('unit')).toEqual([
			...['g', 'kg', 'ml', 'l', 'cucchiaio', 'cucchiaino', 'tazza', 'bicchiere'],
			...['spicchio', 'pizzico', 'fetta', 'foglia', 'rametto', 'mazzetto', 'noce', 'bustina']
		]);
		expect(ids('tool')).toEqual([
			...['forno', 'padella', 'pentola', 'casseruola', 'teglia', 'frullatore'],
			...['frullatore-a-immersione', 'planetaria', 'frusta', 'mattarello', 'colapasta'],
			...['setaccio', 'grattugia', 'mortaio', 'pentola-a-pressione']
		]);
		expect([d.recipe, d.ingredient]).toEqual([[], []]);
	});

	it('has the four list files, the two templates and the two folders kept by a .gitkeep', () => {
		expect(readdirSync('content').sort()).toEqual([
			...listNames.map((n) => `${n}.yaml`),
			'ingredients',
			'recipes',
			'templates'
		].sort());
		expect(readdirSync('content/recipes', { encoding: 'utf8' })).toEqual(['.gitkeep']);
		expect(readdirSync('content/ingredients', { encoding: 'utf8' })).toEqual(['.gitkeep']);
		expect(readdirSync('content/templates').sort()).toEqual(['ingredient.yaml', 'recipe.yaml']);
	});

	it('imports the two templates copied under the ids the recipe template uses', () => {
		const lists = Object.fromEntries(listNames.map((n) => [`content/${n}.yaml`, read(`content/${n}.yaml`)]));
		const dirs = project({
			...lists,
			'content/recipes/pasta.yaml': null,
			'content/ingredients/pomodoro.yaml': null,
			'content/recipes/ricetta-esempio.yaml': read('content/templates/recipe.yaml'),
			'content/ingredients/ingrediente-esempio.yaml': read('content/templates/ingredient.yaml')
		});
		expect(importContent(migratedDb(), dirs)).toEqual({ ok: true, recipes: 1, ingredients: 1 });
	});

	it('explains every field in the templates', () => {
		const templates = read('content/templates/recipe.yaml') + read('content/templates/ingredient.yaml');
		const names = [
			...['name', 'category', 'cost', 'diet', 'description', 'months', 'origin', 'allergens'],
			...['title', 'servings', 'prep_minutes', 'cook_minutes', 'difficulty', 'course', 'source'],
			...['notes', 'tools', 'ingredients', 'steps', 'ingredient', 'quantity', 'unit', 'note']
		];
		for (const field of names) expect(templates, field).toMatch(new RegExp(`^[# -]*${field}:`, 'm'));
	});
});
