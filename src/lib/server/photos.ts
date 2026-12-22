import { eq } from 'drizzle-orm';
import { sections, type Section } from '../urls.ts';
import type { Db } from './db/index.ts';
import { ingredientPhoto, recipePhoto } from './db/schema.ts';

/** The Italian path word of `section` back to the English one, or undefined. */
export const sectionOf = (word: string) =>
	(Object.keys(sections) as Section[]).find((s) => sections[s] === word);

/** The photo bytes of a recipe or ingredient, or `undefined` when none is stored for the id. */
export async function findPhoto(db: Db, section: Section, id: string) {
	const [table, owner] =
		section === 'recipes'
			? [recipePhoto, recipePhoto.recipeId]
			: [ingredientPhoto, ingredientPhoto.ingredientId];
	const row = await db.select({ data: table.data }).from(table).where(eq(owner, id)).get();
	return row && Uint8Array.fromBase64(row.data);
}
