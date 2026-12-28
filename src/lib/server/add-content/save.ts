import { eq, sql } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { draftId } from '../../add-content/draft.ts';
import type { PageError } from '../../add-content/page-error.ts';
import { photoSlots } from '../../add-content/photos.ts';
import { editConflictError, invalidDraftError, saveFailedError } from '../../labels.ts';
import { contentStatements, recipeChildren } from '../content/write.ts';
import type { Recipe } from '../content/types.ts';
import type { Db } from '../db/index.ts';
import {
	activity,
	recipe,
	recipeIngredient,
	recipePhoto,
	recipeStep,
	recipeTool
} from '../db/schema.ts';
import { readChoices } from './choices.ts';
import { checkAddition } from './check.ts';
import type { Addition, Rows } from './check.ts';
import { readExisting } from './existing.ts';
import type { Existing } from './existing.ts';
import { readPhotos } from './photos.ts';
import { parseRecipeDraft } from './submit.ts';

export type SaveResult =
	{ ok: true; id: string } | { ok: false; status: 400 | 409 | 500; errors: PageError[] };
type Refused = Extract<SaveResult, { ok: false }>;

/** Gives each row the photo sent for it. The column only says that there is one: the format is told by the bytes. */
function attachPhotos({ recipes, ingredients }: Rows, photos: Map<string, Uint8Array>) {
	const attach = (row: Rows['recipes' | 'ingredients'][number], entry: string) => {
		const bytes = photos.get(entry);
		if (bytes) Object.assign(row, { photo: `${row.id}.jpg`, photoBytes: bytes });
	};
	for (const r of recipes) attach(r, 'photo');
	for (const i of ingredients) attach(i, recipes.length ? `photo:${i.id}` : 'photo');
}

/** The rows of a parsed addition with the photos of its form, or all its errors. */
async function rowsToSave(addition: Addition, existing: Existing, form: FormData) {
	const slots = addition.recipe
		? photoSlots(
				'recipe',
				addition.ingredients.map((d) => ({ id: draftId(d), name: d.name! }))
			)
		: photoSlots('ingredient', []);
	const { photos, errors: photoErrors } = await readPhotos(form, slots);
	const checked = checkAddition(addition, existing);
	const errors = [...(checked.ok ? [] : checked.errors), ...photoErrors];
	if (!checked.ok || errors.length) return { ok: false, status: 400, errors } satisfies Refused;
	attachPhotos(checked.rows, photos);
	return checked;
}

/** The answer to a write that failed, from what the database holds now: a conflict on an ingredient or a failure. */
function writeFailure(e: unknown, addition: Addition, now?: Existing): Refused {
	const again = now && checkAddition(addition, now, true);
	if (again && !again.ok) return { ok: false, status: 400, errors: again.errors };
	// Drizzle's own message is the whole statement, photos included; D1's is in the cause.
	console.error('Save failed:', e instanceof Error && e.cause ? e.cause : e);
	return { ok: false, status: 500, errors: [{ message: saveFailedError }] };
}

/**
 * Checks a parsed addition with the photos of its form and writes it with its log entry, all or nothing: with
 * `saveRecipeEdit`, the only way the site writes content. Nothing existing is overwritten: the keys of the tables
 * make the write fail, and a second check tells a conflict with another save from any other failure.
 */
export async function saveAddition(
	db: Db,
	userId: number,
	author: string,
	addition: Addition,
	form: FormData
): Promise<SaveResult> {
	const id = draftId(addition.recipe ?? addition.ingredients[0]);
	const recipeId = addition.recipe && id;
	const checked = await rowsToSave(addition, await readExisting(db, recipeId), form);
	if (!checked.ok) return checked;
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
		return writeFailure(e, addition, await readExisting(db, recipeId).catch(() => undefined));
	}
}

const conflict: Refused = { ok: false, status: 409, errors: [{ message: editConflictError }] };
const invalid: Refused = { ok: false, status: 400, errors: [{ message: invalidDraftError }] };

/** The statements that replace a recipe, but for its id and its author, if it still has this version. */
function editStatements(
	db: Db,
	userId: number,
	version: number,
	{ recipes, ingredients }: Rows,
	removePhoto: boolean
): [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]] {
	const { id, tools, lines, steps, photo, photoBytes, ...row }: Recipe = recipes[0];
	const changePhoto = photoBytes || removePhoto;
	return [
		// The lock, so always the first: with another version the user is null, and the refused null undoes the batch.
		db.insert(activity).values({
			at: new Date(),
			action: 'edit_recipe',
			userId: sql`(select ${userId} from ${recipe} where ${recipe.id} = ${id} and ${recipe.version} = ${version})`,
			detail: id
		}),
		...contentStatements(db, { ingredients, recipes: [] }),
		db
			.update(recipe)
			.set({
				title: row.title,
				description: row.description,
				servings: row.servings,
				prepMinutes: row.prepMinutes,
				difficulty: row.difficulty,
				courseId: row.courseId,
				// Null, not undefined: Drizzle would leave the old value.
				indexTitle: row.indexTitle ?? null,
				cookMinutes: row.cookMinutes ?? null,
				source: row.source ?? null,
				link: row.link ?? null,
				notes: row.notes ?? null,
				...(changePhoto && { photo: photo ?? null }),
				version: version + 1
			})
			.where(eq(recipe.id, id)),
		db.delete(recipeTool).where(eq(recipeTool.recipeId, id)),
		db.delete(recipeIngredient).where(eq(recipeIngredient.recipeId, id)),
		db.delete(recipeStep).where(eq(recipeStep.recipeId, id)),
		...recipeChildren(db, id, { tools, lines, steps }),
		...(changePhoto ? [db.delete(recipePhoto).where(eq(recipePhoto.recipeId, id))] : []),
		...(photoBytes
			? [db.insert(recipePhoto).values({ recipeId: id, data: photoBytes.toBase64() })]
			: [])
	];
}

/**
 * Checks the form of the edit of a recipe and writes it with its new ingredients, photos and log entry, all or
 * nothing; `undefined` when the recipe does not exist. The form says the version the edit started from: when the
 * recipe has another one, someone else saved it in the meantime and the edit is refused.
 */
export async function saveRecipeEdit(
	db: Db,
	userId: number,
	id: string,
	form: FormData
): Promise<SaveResult | undefined> {
	const existing = await readExisting(db, id);
	if (!existing.recipeExists) return;
	const sent = form.get('version');
	if (typeof sent !== 'string' || !/^[1-9]\d*$/.test(sent)) return invalid;
	const version = Number(sent);
	if (existing.recipeVersion !== version) return conflict;

	const parsed = parseRecipeDraft(form.get('draft'), await readChoices(db));
	if (!parsed.ok) return { ...parsed, status: 400 };
	const addition = { ...parsed.draft, editing: id };
	const checked = await rowsToSave(addition, existing, form);
	if (!checked.ok) return checked;
	try {
		await db.batch(editStatements(db, userId, version, checked.rows, form.has('photo_removed')));
		return { ok: true, id };
	} catch (e) {
		const now = await readExisting(db, id).catch(() => undefined);
		if (now && now.recipeVersion !== version) return conflict;
		return writeFailure(e, addition, now);
	}
}
