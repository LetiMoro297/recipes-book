import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { expect } from 'vitest';
import { createDb } from '../db/index.ts';
import { runMigrations } from '../db/migrate.ts';
import { tempDir } from '../db/temp-dir.ts';
import { byLocation } from './errors.ts';
import type { ContentError } from './errors.ts';
import type { ListName, Snapshot } from './types.ts';
import { validate } from './validate.ts';

/** YAML text from lines (the line number of a line is its index + 1). */
export const y = (...lines: string[]) => lines.join('\n') + '\n';

/** A real picture (the import decodes photos, so photo fixtures must be images). */
export const image = (format: 'jpeg' | 'png' | 'webp' = 'png', width = 800, height = 600) =>
	sharp({ create: { width, height, channels: 3, background: '#c33' } })[format]().toBuffer();

/** A picture of noise, too heavy for the photo limit once shrunk: 1200 × 900 as WebP. */
export const heavyImage = () =>
	sharp({
		create: {
			width: 1200,
			height: 900,
			channels: 3,
			background: '#000',
			noise: { type: 'gaussian', mean: 128, sigma: 60 }
		}
	})
		.png()
		.toBuffer();

export const fixtureLists: Record<ListName, string> = {
	categories: y('- {id: verdura, name: Verdura}', '- {id: latticini, name: Latticini}'),
	courses: y('- {id: primo, name: Primo}', '- {id: dolce, name: Dolce}'),
	tools: y('- {id: forno, name: Forno}', '- {id: padella, name: Padella}'),
	units: y('- {id: g, name: g}', '- {id: cucchiaio, name: cucchiaio}')
};

export const ingredientLines = ['name: Pomodoro', 'category: verdura', 'cost: low', 'diet: vegan'];
export const recipeLines = [
	'title: Pasta',
	'description: Semplice',
	'servings: 2',
	'prep_minutes: 5',
	'difficulty: 1',
	'course: primo',
	'ingredients:',
	'  - ingredient: pomodoro',
	'steps:',
	'  - Cuocere'
];

/** `base` with each change replacing the field of the same key and its indented lines (or added at the end). */
export function yamlWith(base: string[], ...changes: string[]) {
	const lines = [...base];
	for (const change of changes) {
		const i = lines.findIndex((l) => l.startsWith(`${change.split(':')[0]}:`));
		if (i < 0) lines.push(...change.split('\n'));
		else {
			let end = i + 1;
			while (lines[end]?.startsWith(' ')) end++;
			lines.splice(i, end - i, ...change.split('\n'));
		}
	}
	return y(...lines);
}

export const ingredientWith = (...changes: string[]) => yamlWith(ingredientLines, ...changes);
export const recipeWith = (...changes: string[]) => yamlWith(recipeLines, ...changes);

type Overrides = {
	lists?: Partial<Record<ListName, string>>;
	recipes?: Record<string, string>;
	ingredients?: Record<string, string>;
	photos?: { recipes?: string[]; ingredients?: string[] };
	inbox?: { recipes?: string[]; ingredients?: string[] };
};

const lists = {
	categories: 'ingredient-categories',
	courses: 'courses',
	tools: 'tools',
	units: 'units'
};
const sources = (kind: string, files: Record<string, string>) =>
	Object.entries(files).map(([id, text]) => ({ id, path: `content/${kind}/${id}.yaml`, text }));

/** An in-memory snapshot: lists (verdura, primo, g, forno...), ingredient `pomodoro` and recipe `pasta`, unless overridden. */
export function snap(o: Overrides = {}): Snapshot {
	const texts = { ...fixtureLists, ...o.lists };
	return {
		lists: Object.fromEntries(
			(Object.keys(lists) as ListName[]).map((k) => [
				k,
				{ id: k, path: `content/${lists[k]}.yaml`, text: texts[k] }
			])
		),
		recipes: sources('recipes', o.recipes ?? { pasta: recipeWith() }),
		ingredients: sources('ingredients', o.ingredients ?? { pomodoro: ingredientWith() }),
		photos: {
			dir: 'content/photos',
			recipes: o.photos?.recipes ?? [],
			ingredients: o.photos?.ingredients ?? []
		},
		inbox: {
			dir: 'data/photos',
			recipes: o.inbox?.recipes ?? [],
			ingredients: o.inbox?.ingredients ?? []
		}
	};
}

/** The errors must be exactly these (path, line, a distinctive word of the message), in path/line order. */
export function expectErrors(
	actual: ContentError[],
	...expected: [path: string, line: number | undefined, word: string][]
) {
	expect([...actual].sort(byLocation)).toEqual(
		expected.map(([path, line, word]) => ({ path, line, message: expect.stringContaining(word) }))
	);
}

/**
 * Writes lists (verdura, primo, g, forno...), ingredient `pomodoro` and recipe `pasta` to a temporary content folder,
 * plus `files` (paths relative to the project, under `content/` or `photos/`; `null` removes a default).
 */
export function project(files: Record<string, string | Buffer | null> = {}) {
	const root = tempDir();
	const all: Record<string, string | Buffer | null> = {
		'content/ingredient-categories.yaml': fixtureLists.categories,
		'content/courses.yaml': fixtureLists.courses,
		'content/tools.yaml': fixtureLists.tools,
		'content/units.yaml': fixtureLists.units,
		'content/ingredients/pomodoro.yaml': ingredientWith(),
		'content/recipes/pasta.yaml': recipeWith(),
		...files
	};
	for (const [path, text] of Object.entries(all)) {
		mkdirSync(dirname(join(root, path)), { recursive: true });
		if (text !== null) writeFileSync(join(root, path), text);
	}
	return {
		root,
		contentPath: join(root, 'content'),
		photosPath: join(root, 'photos'),
		photosInboxPath: join(root, 'inbox')
	};
}

/** The validated content of `snap(overrides)`. */
export function validContent(overrides: Parameters<typeof snap>[0] = {}) {
	const { content, errors } = validate(snap(overrides));
	expect(errors).toEqual([]);
	return content!;
}

/** A new migrated database in a temporary folder. */
export function migratedDb() {
	const db = createDb(join(tempDir(), 'test.db'));
	runMigrations(db);
	return db;
}

const contentTables = [
	'ingredient_category',
	'course',
	'tool',
	'unit',
	'ingredient',
	'ingredient_month',
	'ingredient_origin',
	'ingredient_allergen',
	'recipe',
	'recipe_tool',
	'recipe_ingredient',
	'recipe_step'
];

/** Every row of every content table. */
export const dump = (db: ReturnType<typeof migratedDb>) =>
	Object.fromEntries(
		contentTables.map((t) => [t, db.$client.prepare(`select * from ${t} order by rowid`).all()])
	);
