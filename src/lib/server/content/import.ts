import type { Db } from '../db/index.ts';
import type { ContentError } from './errors.ts';
import { readContent } from './read.ts';
import { validate } from './validate.ts';
import { replaceContent } from './write.ts';

export type ImportResult =
	{ ok: true; recipes: number; ingredients: number } | { ok: false; errors: ContentError[] };

/** Reads and checks the content and photos, then replaces the database content; or changes nothing. */
export function importContent(
	db: Db,
	{ contentPath, photosPath }: { contentPath: string; photosPath: string }
): ImportResult {
	const { snapshot, errors } = readContent(contentPath, photosPath);
	const checked = validate(snapshot);
	const all = [...errors, ...checked.errors];
	if (all.length || !checked.content) return { ok: false, errors: all };
	try {
		replaceContent(db, checked.content);
	} catch (e) {
		const message = e instanceof Error ? e.message : String(e);
		return {
			ok: false,
			errors: [{ path: 'database', message: `write failed, nothing changed: ${message}` }]
		};
	}
	const { recipes, ingredients } = checked.content;
	return { ok: true, recipes: recipes.length, ingredients: ingredients.length };
}
