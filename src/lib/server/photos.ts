import { eq } from 'drizzle-orm';
import { readFile } from 'node:fs/promises';
import { basename, extname, join, relative, resolve, isAbsolute } from 'node:path';
import { sections, type Section } from '../urls.ts';
import type { Db } from './db/index.ts';
import { ingredient, recipe } from './db/schema.ts';

const contentTypes: Record<string, string> = {
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.webp': 'image/webp'
};

/** The Italian path word of `section` back to the English one, or undefined. */
export const sectionOf = (word: string) =>
	(Object.keys(sections) as Section[]).find((s) => sections[s] === word);

/**
 * The photo of a recipe or ingredient: its bytes and content type, or `undefined` when the id is invalid or
 * unknown, the item has no photo, the stored name is not a plain file name, or the file is missing.
 */
export async function readPhoto(db: Db, photosPath: string, section: Section, id: string) {
	if (!/^[a-z0-9-]+$/.test(id)) return undefined;
	const table = section === 'recipes' ? recipe : ingredient;
	const row = db.select({ photo: table.photo }).from(table).where(eq(table.id, id)).get();
	const name = row?.photo;
	const contentType = name ? contentTypes[extname(name).toLowerCase()] : undefined;
	if (!name || !contentType || name === '.' || name === '..' || basename(name) !== name)
		return undefined;

	const folder = resolve(photosPath, section);
	const file = resolve(join(folder, name));
	const inside = relative(folder, file);
	if (inside.startsWith('..') || isAbsolute(inside)) return undefined;
	try {
		return { bytes: await readFile(file), contentType };
	} catch {
		return undefined;
	}
}
