import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { D1Database, D1PreparedStatement } from '@cloudflare/workers-types';
import { getTableName, sql } from 'drizzle-orm';
import { afterAll, beforeEach, expect, vi } from 'vitest';
import { createDb } from '../db/index.ts';
import type { Db } from '../db/index.ts';
import { openLocalDb } from '../db/local.ts';
import { runMigrations } from '../db/migrate.ts';
import { tempDir } from '../db/temp-dir.ts';
import { byLocation } from './errors.ts';
import type { ContentError } from './errors.ts';
import type { ListName, PhotoFile, Snapshot } from './types.ts';
import { validate } from './validate.ts';
import { contentTables } from './write.ts';

/** YAML text from lines (the line number of a line is its index + 1). */
export const y = (...lines: string[]) => lines.join('\n') + '\n';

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
	/** By name, or with its bytes (the name itself otherwise). */
	photos?: { recipes?: (string | PhotoFile)[]; ingredients?: (string | PhotoFile)[] };
};

const photoFiles = (files: (string | PhotoFile)[] = []) =>
	files.map((f) => (typeof f === 'string' ? { name: f, bytes: Buffer.from(f) } : f));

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
			recipes: photoFiles(o.photos?.recipes),
			ingredients: photoFiles(o.photos?.ingredients)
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
		photosPath: join(root, 'photos')
	};
}

/** The validated content of `snap(overrides)`. */
export function validContent(overrides: Parameters<typeof snap>[0] = {}) {
	const { content, errors } = validate(snap(overrides));
	expect(errors).toEqual([]);
	return content!;
}

/** The migrated local D1 of a test file, with empty content tables at the start of each test. */
export async function testDb() {
	const { db, binding, close } = await openLocalDb(tempDir());
	await runMigrations(db);
	const empty = async () => {
		for (const table of contentTables.toReversed()) await db.delete(table);
	};
	beforeEach(empty);
	afterAll(close);
	return { db, binding, empty };
}

/** The rows of a query. */
export const rows = (db: Db, query: string) => db.all<Record<string, unknown>>(sql.raw(query));

/** Every row of every content table. */
export async function dump(db: Db) {
	const tables = contentTables.map(getTableName);
	return Object.fromEntries(
		await Promise.all(
			tables.map(async (t) => [t, await rows(db, `select * from ${t} order by rowid`)] as const)
		)
	);
}

/** `db` on a binding that counts its calls: a batch is one, and so is a statement run alone. */
export const countedDb = (binding: D1Database) => {
	const calls = vi.fn();
	const originals = new WeakMap<object, D1PreparedStatement>();
	const wrap = (original: D1PreparedStatement): object => {
		const run = (method: 'all' | 'raw' | 'run' | 'first') => () => {
			calls();
			return (original[method] as () => unknown)();
		};
		const wrapped = {
			bind: (...params: unknown[]) => {
				expect(params.length).toBeLessThanOrEqual(100);
				return wrap(original.bind(...params));
			},
			all: run('all'),
			raw: run('raw'),
			run: run('run'),
			first: run('first')
		};
		originals.set(wrapped, original);
		return wrapped;
	};
	const counting = {
		prepare: (query: string) => wrap(binding.prepare(query)),
		batch: (statements: object[]) => {
			calls();
			return binding.batch(statements.map((s) => originals.get(s)!));
		}
	};
	return { calls, db: createDb(counting as unknown as D1Database) };
};
