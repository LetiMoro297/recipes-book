import type { BatchItem } from 'drizzle-orm/batch';
import { draftId } from '../../add-content/draft.ts';
import type { PageError } from '../../add-content/page-error.ts';
import { photoSlots } from '../../add-content/photos.ts';
import { saveFailedError } from '../../labels.ts';
import { contentStatements } from '../content/write.ts';
import type { Db } from '../db/index.ts';
import { activity } from '../db/schema.ts';
import { checkAddition } from './check.ts';
import type { Addition, Rows } from './check.ts';
import { readExisting } from './existing.ts';
import { readPhotos } from './photos.ts';

export type SaveResult =
	{ ok: true; id: string } | { ok: false; status: 400 | 500; errors: PageError[] };

/** Gives each row the photo sent for it. The column only says that there is one: the format is told by the bytes. */
function attachPhotos({ recipes, ingredients }: Rows, photos: Map<string, Uint8Array>) {
	const attach = (row: Rows['recipes' | 'ingredients'][number], entry: string) => {
		const bytes = photos.get(entry);
		if (bytes) Object.assign(row, { photo: `${row.id}.jpg`, photoBytes: bytes });
	};
	for (const r of recipes) attach(r, 'photo');
	for (const i of ingredients) attach(i, recipes.length ? `photo:${i.id}` : 'photo');
}

/**
 * Checks a parsed addition with the photos of its form and writes it with its log entry, all or nothing: the only
 * way the site writes content. Nothing existing is overwritten: the keys of the tables make the write fail, and a
 * second check tells a conflict with another save from any other failure.
 */
export async function saveAddition(
	db: Db,
	userId: number,
	author: string,
	addition: Addition,
	form: FormData
): Promise<SaveResult> {
	const { recipe, ingredients } = addition;
	const id = draftId(recipe ?? ingredients[0]);
	const slots = recipe
		? photoSlots(
				'recipe',
				ingredients.map((d) => ({ id: draftId(d), name: d.name! }))
			)
		: photoSlots('ingredient', []);
	const { photos, errors: photoErrors } = await readPhotos(form, slots);

	const recipeId = recipe && id;
	const checked = checkAddition(addition, await readExisting(db, recipeId));
	const errors = [...(checked.ok ? [] : checked.errors), ...photoErrors];
	if (!checked.ok || errors.length) return { ok: false, status: 400, errors };
	attachPhotos(checked.rows, photos);
	// Set here, after the check: no request can choose it.
	for (const row of checked.rows.recipes) row.author = author;

	const statements = contentStatements(db, checked.rows);
	if (recipeId)
		statements.push(
			db.insert(activity).values({ at: new Date(), action: 'add_recipe', userId, detail: recipeId })
		);
	try {
		// Never empty: an addition has a recipe or an ingredient.
		await db.batch(statements as [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]]);
		return { ok: true, id };
	} catch (e) {
		// A database that does not answer now either is not a conflict.
		const now = await readExisting(db, recipeId).catch(() => undefined);
		const again = now && checkAddition(addition, now, true);
		if (again && !again.ok) return { ok: false, status: 400, errors: again.errors };
		// Drizzle's own message is the whole statement, photos included; D1's is in the cause.
		console.error('Save failed:', e instanceof Error && e.cause ? e.cause : e);
		return { ok: false, status: 500, errors: [{ message: saveFailedError }] };
	}
}
