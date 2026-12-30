import { and, eq, sql } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { draftId } from '../../add-content/draft.ts';
import type { PageError } from '../../add-content/page-error.ts';
import { photoSlots } from '../../add-content/photos.ts';
import {
	editConflictError,
	ingredientConflictError,
	invalidDraftError,
	saveFailedError
} from '../../labels.ts';
import { newVersion, sameSeries } from '../../version.ts';
import { contentStatements, ingredientChildren, recipeChildren } from '../content/write.ts';
import type { Ingredient, Recipe } from '../content/types.ts';
import type { Db } from '../db/index.ts';
import {
	activity,
	ingredient,
	ingredientAllergen,
	ingredientMonth,
	ingredientOrigin,
	ingredientPhoto,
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
import { parseIngredientDraft, parseRecipeDraft } from './submit.ts';

export type SaveResult =
	{ ok: true; id: string } | { ok: false; status: 400 | 409 | 500; errors: PageError[] };
type Refused = Extract<SaveResult, { ok: false }>;

/** Gives each row the photo sent for it. The column only says that there is one: the format is told by the bytes. */
function attachPhotos(
	{ recipes, ingredients }: Rows,
	addition: Addition,
	photos: Map<string, Uint8Array>
) {
	const attach = (row: Rows['recipes' | 'ingredients'][number], entry: string) => {
		const bytes = photos.get(entry);
		if (bytes) Object.assign(row, { photo: `${row.id}.jpg`, photoBytes: bytes });
	};
	for (const r of recipes) attach(r, 'photo');
	// By the draft's id, which a restored row may not have; the rows are in the order of the drafts.
	for (const [i, row] of ingredients.entries())
		attach(row, recipes.length ? `photo:${draftId(addition.ingredients[i])}` : 'photo');
}

/** The ids of the deleted ingredients the rows write over. */
const restoredBy = ({ ingredients }: Rows) =>
	new Set(ingredients.filter((i) => i.restores).map((i) => i.id));

/**
 * The rows of a parsed addition with the photos of its form, or all its errors. New and restored ingredients start a
 * series of versions: set here, after the check, so no request can choose it.
 */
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
	attachPhotos(checked.rows, addition, photos);
	for (const row of checked.rows.ingredients) row.version = newVersion();
	return checked;
}

/** The answer to a write that failed, from what the database holds now: a conflict on an ingredient or a failure. */
function writeFailure(e: unknown, addition: Addition, rows: Rows, now?: Existing): Refused {
	const again = now && checkAddition(addition, now, restoredBy(rows));
	if (again && !again.ok) return { ok: false, status: 400, errors: again.errors };
	// Drizzle's own message is the whole statement, photos included; D1's is in the cause.
	console.error('Save failed:', e instanceof Error && e.cause ? e.cause : e);
	return { ok: false, status: 500, errors: [{ message: saveFailedError }] };
}

/**
 * Checks a parsed addition with the photos of its form and writes it with its log entry, all or nothing: with
 * `saveRecipeEdit`, `saveIngredientEdit` and `deleteRecipe`, the only way the site writes content. Nothing existing is
 * overwritten: the keys of the tables make the write fail, and a second check tells a conflict with another save from any other failure.
 */
export async function saveAddition(
	db: Db,
	userId: number,
	author: string,
	addition: Addition,
	form: FormData
): Promise<SaveResult> {
	const recipeId = addition.recipe && draftId(addition.recipe);
	const checked = await rowsToSave(addition, await readExisting(db, recipeId), form);
	if (!checked.ok) return checked;
	const id = recipeId ?? checked.rows.ingredients[0].id;
	// Set here, after the check: no request can choose it.
	for (const row of checked.rows.recipes) Object.assign(row, { author, version: newVersion() });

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
		return writeFailure(e, addition, checked.rows, now);
	}
}

const conflict: Refused = { ok: false, status: 409, errors: [{ message: editConflictError }] };
const ingredientConflict: Refused = {
	ok: false,
	status: 409,
	errors: [{ message: ingredientConflictError }]
};
const invalid: Refused = { ok: false, status: 400, errors: [{ message: invalidDraftError }] };

/** The version the edit of a form started from, or `undefined` when missing or not one. */
function sentVersion(form: FormData) {
	const sent = form.get('version');
	return typeof sent === 'string' && /^[1-9]\d*$/.test(sent) ? Number(sent) : undefined;
}

/** The statements that replace a recipe, but for its id and its author, if it still has this version. */
function editStatements(
	db: Db,
	userId: number,
	version: number,
	{ recipes, ingredients, newEntries }: Rows,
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
		...contentStatements(db, { ingredients, recipes: [], newEntries }),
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
 * recipe has another one of its series, someone else saved it in the meantime and the edit is refused; another series
 * is a new recipe at the same address, so the edited one does not exist.
 */
export async function saveRecipeEdit(
	db: Db,
	userId: number,
	id: string,
	form: FormData
): Promise<SaveResult | undefined> {
	const existing = await readExisting(db, id);
	if (!existing.recipeExists) return;
	const version = sentVersion(form);
	if (version === undefined) return invalid;
	if (!sameSeries(existing.recipeVersion, version)) return;
	if (existing.recipeVersion !== version) return conflict;

	const parsed = parseRecipeDraft(form.get('draft'), await readChoices(db, id));
	if (!parsed.ok) return { ...parsed, status: 400 };
	const addition = { ...parsed.draft, editing: id };
	const checked = await rowsToSave(addition, existing, form);
	if (!checked.ok) return checked;
	try {
		await db.batch(editStatements(db, userId, version, checked.rows, form.has('photo_removed')));
		return { ok: true, id };
	} catch (e) {
		const now = await readExisting(db, id).catch(() => undefined);
		if (now && !sameSeries(now.recipeVersion, version)) return;
		if (now && now.recipeVersion !== version) return conflict;
		return writeFailure(e, addition, checked.rows, now);
	}
}

/**
 * Deletes a recipe and logs it, all or nothing; the database removes its tools, lines, steps and photo with it.
 * `false` when there is no such recipe.
 */
export async function deleteRecipe(db: Db, userId: number, id: string): Promise<boolean> {
	const found = eq(recipe.id, id);
	try {
		await db.batch([
			// The lock, so always the first: without the recipe the user is null, and the refused null undoes the batch.
			db.insert(activity).values({
				at: new Date(),
				action: 'delete_recipe',
				userId: sql`(select ${userId} from ${recipe} where ${found})`,
				detail: id
			}),
			db.delete(recipe).where(found)
		]);
		return true;
	} catch (e) {
		if ((await db.select({ id: recipe.id }).from(recipe).where(found)).length) throw e;
		return false;
	}
}

/**
 * Deletes an ingredient and logs it, all or nothing: one that recipes use stays as deleted, without its photo, so
 * that they keep their lines; an unused one is removed, and the database removes its months, origins and allergens.
 * `false` when there is no such ingredient, or it is already deleted.
 */
export async function deleteIngredient(db: Db, userId: number, id: string): Promise<boolean> {
	const found = and(eq(ingredient.id, id), eq(ingredient.deleted, false));
	// Decided inside the batch: a recipe saved since any earlier read counts.
	const used = sql`exists (select 1 from ${recipeIngredient} where ${recipeIngredient.ingredientId} = ${id})`;
	try {
		await db.batch([
			// The lock, as for a recipe.
			db.insert(activity).values({
				at: new Date(),
				action: 'delete_ingredient',
				userId: sql`(select ${userId} from ${ingredient} where ${found})`,
				detail: id
			}),
			db.update(ingredient).set({ deleted: true, photo: null }).where(and(found, used)),
			db.delete(ingredientPhoto).where(eq(ingredientPhoto.ingredientId, id)),
			// Only an unused one is still not deleted.
			db.delete(ingredient).where(found)
		]);
		return true;
	} catch (e) {
		if ((await db.select({ id: ingredient.id }).from(ingredient).where(found)).length) throw e;
		return false;
	}
}

/** The statements that replace an ingredient, but for its id, if it still has this version. */
function ingredientEditStatements(
	db: Db,
	userId: number,
	version: number,
	{ ingredients, newEntries }: Rows,
	removePhoto: boolean
): [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]] {
	const { id, months, origin, allergens, photo, photoBytes, ...row }: Ingredient = ingredients[0];
	const changePhoto = photoBytes || removePhoto;
	return [
		// The lock, as for a recipe.
		db.insert(activity).values({
			at: new Date(),
			action: 'edit_ingredient',
			userId: sql`(select ${userId} from ${ingredient} where ${ingredient.id} = ${id} and ${ingredient.version} = ${version} and not ${ingredient.deleted})`,
			detail: id
		}),
		// Before the update: a new category must exist when the ingredient takes it.
		...contentStatements(db, { ingredients: [], recipes: [], newEntries }),
		db
			.update(ingredient)
			.set({
				name: row.name,
				categoryId: row.categoryId,
				cost: row.cost,
				diet: row.diet,
				noAllergens: row.noAllergens,
				// Null, not undefined: Drizzle would leave the old value.
				description: row.description ?? null,
				...(changePhoto && { photo: photo ?? null }),
				version: version + 1
			})
			.where(eq(ingredient.id, id)),
		db.delete(ingredientMonth).where(eq(ingredientMonth.ingredientId, id)),
		db.delete(ingredientOrigin).where(eq(ingredientOrigin.ingredientId, id)),
		db.delete(ingredientAllergen).where(eq(ingredientAllergen.ingredientId, id)),
		...ingredientChildren(db, id, { months, origin, allergens }),
		...(changePhoto
			? [db.delete(ingredientPhoto).where(eq(ingredientPhoto.ingredientId, id))]
			: []),
		...(photoBytes
			? [db.insert(ingredientPhoto).values({ ingredientId: id, data: photoBytes.toBase64() })]
			: [])
	];
}

/** As `saveRecipeEdit`, for an ingredient; a deleted one does not exist. */
export async function saveIngredientEdit(
	db: Db,
	userId: number,
	id: string,
	form: FormData
): Promise<SaveResult | undefined> {
	const versionIn = ({ ingredients }: Existing) =>
		ingredients.find((i) => i.id === id && !i.deleted)?.version;
	const existing = await readExisting(db);
	const stored = versionIn(existing);
	if (stored === undefined) return;
	const version = sentVersion(form);
	if (version === undefined) return invalid;
	if (!sameSeries(stored, version)) return;
	if (stored !== version) return ingredientConflict;

	const parsed = parseIngredientDraft(form.get('draft'), await readChoices(db));
	if (!parsed.ok) return { ...parsed, status: 400 };
	const { draft, newEntries } = parsed;
	const addition = { ingredients: [draft], newEntries, editing: id };
	const checked = await rowsToSave(addition, existing, form);
	if (!checked.ok) return checked;
	try {
		const removePhoto = form.has('photo_removed');
		await db.batch(ingredientEditStatements(db, userId, version, checked.rows, removePhoto));
		return { ok: true, id };
	} catch (e) {
		const now = await readExisting(db).catch(() => undefined);
		if (now && !sameSeries(versionIn(now), version)) return;
		if (now && versionIn(now) !== version) return ingredientConflict;
		return writeFailure(e, addition, checked.rows, now);
	}
}
