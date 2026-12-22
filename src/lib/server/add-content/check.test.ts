import { cpSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { addNewIngredient, emptyRecipeDraft } from '../../add-content/draft.ts';
import type { IngredientDraft, RecipeDraft } from '../../add-content/draft.ts';
import { importContent } from '../content/import.ts';
import { readContent } from '../content/read.ts';
import {
	dump,
	image,
	ingredientWith,
	migratedDb,
	project,
	recipeWith
} from '../content/test-support.ts';
import { validate } from '../content/validate.ts';
import { checkAddition } from './check.ts';
import type { CheckResult } from './check.ts';
import { readExisting } from './existing.ts';
import { recipeToYaml } from './serialize.ts';

// `project()` has the lists (verdura, primo, g, forno...), the ingredient `pomodoro` and the recipe `pasta`.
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
/** A recipe using the new, registered `peperoncino`. */
const withPeperoncino = () => {
	const r = recipe();
	r.ingredients.push({ ingredient: addNewIngredient(r, 'Peperoncino') });
	return r;
};
const check = (
	addition: Parameters<typeof checkAddition>[0],
	files: Record<string, string | null> = {}
) => {
	const { contentPath } = project(files);
	return { contentPath, result: checkAddition(addition, readExisting(contentPath)) };
};
const failed = (r: CheckResult) => {
	if (r.ok) throw new Error('expected a failed check');
	return r;
};

describe('checkAddition', () => {
	it('accepts a valid recipe, giving its file', () => {
		const draft = recipe();
		const { contentPath, result } = check({ recipe: draft, ingredients: [] });
		expect(result).toEqual({
			ok: true,
			pending: [],
			files: [
				{
					kind: 'recipe',
					id: 'sugo-semplice',
					path: join(contentPath, 'recipes/sugo-semplice.yaml'),
					text: recipeToYaml(draft)
				}
			]
		});
	});

	it('reports exactly the errors of the import, with their field', () => {
		const draft = recipe({
			course: 'primi',
			index_title: 'Pomodoro',
			ingredients: [{ ingredient: 'pomodoro', unit: 'g' }]
		});
		const { contentPath, result } = check({ recipe: draft, ingredients: [] });
		const path = join(contentPath, 'recipes/sugo-semplice.yaml');
		const snapshot = readContent(contentPath, '', '').snapshot;
		snapshot.recipes.push({ id: 'sugo-semplice', path, text: recipeToYaml(draft) });
		const expected = validate(snapshot).errors;
		expect(expected).toHaveLength(3);
		const { errors, contentErrors } = failed(result);
		expect(contentErrors).toEqual([]);
		expect(errors.map(({ line, message }) => ({ path, line, message }))).toEqual(expected);
		expect(errors.map((e) => e.field).sort()).toEqual(['course', 'index_title', 'ingredients']);
		for (const e of errors) expect(e.target).toEqual({ kind: 'recipe', id: 'sugo-semplice' });
	});

	it('reports a name used by an existing ingredient', () => {
		const { errors } = failed(check({ ingredients: [ingredient({ name: 'POMODORO ' })] }).result);
		expect(errors).toEqual([
			{
				target: { kind: 'ingredient', id: 'pomodoro' },
				field: 'name',
				message: expect.stringContaining('esiste già')
			}
		]);
		const other = failed(
			check(
				{ ingredients: [ingredient({ name: 'LIMONE' })] },
				{
					'content/ingredients/agrume.yaml': ingredientWith('name: Limone')
				}
			).result
		);
		expect(other.errors).toEqual([
			expect.objectContaining({
				target: { kind: 'ingredient', id: 'limone' },
				field: 'name',
				message: expect.stringContaining('name repeats the name of')
			})
		]);
	});

	it('is not ok while the existing content is broken', () => {
		const { contentPath, result } = check(
			{ recipe: recipe(), ingredients: [] },
			{ 'content/recipes/pasta.yaml': recipeWith('servings: 0') }
		);
		const { errors, contentErrors } = failed(result);
		expect(errors).toEqual([]);
		expect(contentErrors).toEqual([
			{
				path: join(contentPath, 'recipes/pasta.yaml'),
				line: 3,
				message: expect.stringContaining('servings')
			}
		]);
	});

	it('ignores the photos', () => {
		const { result } = check(
			{ recipe: recipe(), ingredients: [] },
			{ 'photos/recipes/nessuno.png': 'x', 'inbox/recipes/pasta.txt': 'x' }
		);
		expect(result.ok).toBe(true);
	});
});

describe('recipe and new ingredients', () => {
	it('checks them together: ingredients first, then the recipe', () => {
		const { contentPath, result } = check({
			recipe: withPeperoncino(),
			ingredients: [ingredient()]
		});
		if (!result.ok) throw new Error(JSON.stringify(result));
		expect(result.pending).toEqual([]);
		expect(result.files.map((f) => f.path)).toEqual([
			join(contentPath, 'ingredients/peperoncino.yaml'),
			join(contentPath, 'recipes/sugo-semplice.yaml')
		]);
	});

	it('accepts the recipe first, with the new ingredient pending', () => {
		const { result } = check({ recipe: withPeperoncino(), ingredients: [] });
		if (!result.ok) throw new Error(JSON.stringify(result));
		expect(result.pending).toEqual([{ id: 'peperoncino', name: 'Peperoncino' }]);
		expect(result.files.map((f) => f.id)).toEqual(['sugo-semplice']);
	});

	it('reports an unknown ingredient', () => {
		const r = recipe();
		r.ingredients.push({ ingredient: 'peperoncino' });
		const { errors } = failed(check({ recipe: r, ingredients: [] }).result);
		expect(errors).toEqual([
			{
				target: { kind: 'recipe', id: 'sugo-semplice' },
				field: 'ingredients',
				line: expect.any(Number),
				message: expect.stringContaining("unknown id 'peperoncino'")
			}
		]);
	});

	it('reports an invalid new ingredient on its own field', () => {
		const draft = ingredient({ category: 'spezie' });
		const { errors } = failed(check({ recipe: withPeperoncino(), ingredients: [draft] }).result);
		expect(errors).toEqual([
			expect.objectContaining({
				target: { kind: 'ingredient', id: 'peperoncino' },
				field: 'category'
			})
		]);
	});
});

describe('existing ids', () => {
	it('are never overwritten', () => {
		const { errors } = failed(
			check({ recipe: recipe({ title: 'Pasta' }), ingredients: [] }).result
		);
		expect(errors).toEqual([
			{
				target: { kind: 'recipe', id: 'pasta' },
				field: 'title',
				message: expect.stringContaining('"pasta"')
			}
		]);
	});

	it('give their own error, as does an empty id or a repeated draft, without the import validation', () => {
		const drafts = [
			ingredient({ name: 'Pomodoro' }),
			ingredient({ name: '!!!' }),
			ingredient(),
			ingredient()
		];
		const { errors } = failed(check({ ingredients: drafts }).result);
		expect(errors).toEqual([
			{
				target: { kind: 'ingredient', id: 'pomodoro' },
				field: 'name',
				message: expect.stringContaining('esiste già')
			},
			{
				target: { kind: 'ingredient', id: '' },
				field: 'name',
				message: expect.stringContaining('id')
			},
			{
				target: { kind: 'ingredient', id: 'peperoncino' },
				field: 'name',
				message: expect.stringContaining('bozza')
			}
		]);
	});
});

/** Every file under `dir`, by relative path, with its bytes. */
const files = (dir: string): Record<string, string> =>
	Object.fromEntries(
		readdirSync(dir, { recursive: true, encoding: 'utf8' })
			.filter((p) => statSync(join(dir, p)).isFile())
			.map((p) => [p, readFileSync(join(dir, p)).toString('base64')])
	);

it('writes nothing, ok or not', async () => {
	const dirs = project({ 'inbox/recipes/pasta.png': await image() });
	const db = migratedDb();
	expect(await importContent(db, dirs)).toMatchObject({ ok: true });
	const before = { files: files(dirs.root), db: dump(db) };
	const existing = readExisting(dirs.contentPath);
	expect(
		checkAddition({ recipe: withPeperoncino(), ingredients: [ingredient()] }, existing).ok
	).toBe(true);
	expect(
		checkAddition({ recipe: recipe({ course: 'nessuno' }), ingredients: [] }, existing).ok
	).toBe(false);
	expect({ files: files(dirs.root), db: dump(db) }).toEqual(before);
});

it('gives files that import once written', async () => {
	const dirs = project();
	const copy = project({ 'content/recipes/pasta.yaml': null });
	cpSync(dirs.contentPath, copy.contentPath, { recursive: true });
	const result = checkAddition(
		{ recipe: withPeperoncino(), ingredients: [ingredient()] },
		readExisting(dirs.contentPath)
	);
	if (!result.ok) throw new Error(JSON.stringify(result));
	for (const f of result.files)
		writeFileSync(f.path.replace(dirs.contentPath, copy.contentPath), f.text);
	expect(await importContent(migratedDb(), copy)).toEqual({ ok: true, recipes: 2, ingredients: 2 });
});
