import type { Db } from '../db/index.ts';
import type { ContentError } from './errors.ts';
import { readContent } from './read.ts';
import { isUpToDate, shrinkPhotos, writePhotos } from './shrink-photos.ts';
import { validate } from './validate.ts';
import { replaceContent } from './write.ts';

export type ImportResult =
	{ ok: true; recipes: number; ingredients: number } | { ok: false; errors: ContentError[] };

/**
 * Reads and checks the content and photos. When there is no error at all, shrinks the photos, writes them and
 * replaces the database content; otherwise changes nothing.
 */
export async function importContent(
	db: Db,
	{ contentPath, photosPath, photosInboxPath }: { contentPath: string; photosPath: string; photosInboxPath: string }
): Promise<ImportResult> {
	const { snapshot, errors } = readContent(contentPath, photosPath, photosInboxPath);
	const checked = validate(snapshot);
	// An inbox photo already imported is skipped: not read, so a second import changes no file.
	const pending = checked.photoFiles.filter((file) => !file.inbox || !isUpToDate(file));
	const shrunk = await shrinkPhotos(pending);
	const all = [...errors, ...checked.errors, ...shrunk.errors];
	if (all.length || !checked.content) return { ok: false, errors: all };
	try {
		await writePhotos(shrunk.photos);
		replaceContent(db, checked.content);
	} catch (e) {
		const message = e instanceof Error ? e.message : String(e);
		return {
			ok: false,
			errors: [{ path: 'database', message: `write failed, the database was not changed: ${message}` }]
		};
	}
	const { recipes, ingredients } = checked.content;
	return { ok: true, recipes: recipes.length, ingredients: ingredients.length };
}
