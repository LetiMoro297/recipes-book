import { eq } from 'drizzle-orm';
import { sections, type Section } from '../urls.ts';
import type { Db } from './db/index.ts';
import { ingredientPhoto, recipePhoto } from './db/schema.ts';

/** The Italian path word of `section` back to the English one, or undefined. */
export const sectionOf = (word: string) =>
	(Object.keys(sections) as Section[]).find((s) => sections[s] === word);

/** Whether a photo is a JPEG by its first bytes; those of the first load are WebP. */
export const isJpeg = (bytes: Uint8Array) =>
	bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

/** The photo bytes of a recipe or ingredient, or `undefined` when none is stored for the id. */
export async function findPhoto(db: Db, section: Section, id: string) {
	const [table, owner] =
		section === 'recipes'
			? [recipePhoto, recipePhoto.recipeId]
			: [ingredientPhoto, ingredientPhoto.ingredientId];
	const row = await db.select({ data: table.data }).from(table).where(eq(owner, id)).get();
	return row && Uint8Array.fromBase64(row.data);
}
