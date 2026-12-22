import { eq } from 'drizzle-orm';
import { sections, type Section } from '../urls.ts';
import type { Db } from './db/index.ts';
import { ingredient, recipe } from './db/schema.ts';

/** The Italian path word of `section` back to the English one, or undefined. */
export const sectionOf = (word: string) =>
	(Object.keys(sections) as Section[]).find((s) => sections[s] === word);

/**
 * The asset of the photo of a recipe or ingredient, or `undefined` when the id is unknown, the item has no photo or
 * its photo is not in `files`: the photos of the build, `/content/photos/<section>/<name>` → asset. The stored name
 * is only looked up there, never opened as a path.
 */
export async function findPhoto(
	db: Db,
	files: Record<string, string>,
	section: Section,
	id: string
) {
	const table = section === 'recipes' ? recipe : ingredient;
	const row = await db.select({ photo: table.photo }).from(table).where(eq(table.id, id)).get();
	const key = row?.photo && `/content/photos/${section}/${row.photo}`;
	return key && Object.hasOwn(files, key) ? files[key] : undefined;
}
