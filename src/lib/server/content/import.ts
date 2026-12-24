import type { Db } from '../db/index.ts';
import type { ContentError } from './errors.ts';
import { readContent } from './read.ts';
import { validate } from './validate.ts';
import { hasContent, writeContent } from './write.ts';

export type ImportResult =
	| { ok: true; alreadyLoaded: true }
	| { ok: true; alreadyLoaded: false; recipes: number; ingredients: number }
	| { ok: false; errors: ContentError[] };

/**
 * Loads the content and the photos into an empty database, only when there is no error at all. A database
 * that already has content is left alone, without reading any file.
 */
export async function importContent(
	db: Db,
	{ contentPath, photosPath }: { contentPath: string; photosPath: string }
): Promise<ImportResult> {
	if (await hasContent(db)) return { ok: true, alreadyLoaded: true };
	const { snapshot, errors } = readContent(contentPath, photosPath);
	const checked = validate(snapshot);
	const all = [...errors, ...checked.errors];
	if (all.length || !checked.content) return { ok: false, errors: all };
	try {
		await writeContent(db, checked.content);
	} catch (e) {
		// Drizzle's own message is the whole statement; D1's is in the cause.
		const reason = e instanceof Error && e.cause instanceof Error ? e.cause : e;
		const message = reason instanceof Error ? reason.message : String(reason);
		return {
			ok: false,
			errors: [
				{ path: 'database', message: `write failed, the database was not changed: ${message}` }
			]
		};
	}
	const { recipes, ingredients } = checked.content;
	return {
		ok: true,
		alreadyLoaded: false,
		recipes: recipes.length,
		ingredients: ingredients.length
	};
}
