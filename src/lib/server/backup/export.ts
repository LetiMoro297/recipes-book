import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { asc, eq } from 'drizzle-orm';
import sharp from 'sharp';
import { Document, isMap, isSeq } from 'yaml';
import { noAllergensValue } from '../../content-codes.ts';
import { allergenState } from '../../ingredient-view.ts';
import { ingredientToYaml, recipeToYaml } from '../add-content/serialize.ts';
import { listFiles } from '../content/types.ts';
import type { Db } from '../db/index.ts';
import * as t from '../db/schema.ts';

/** The content tables in one batch, so that the rows are consistent; photos only as the ids that have one. */
const read = (db: Db) =>
	db.batch([
		db
			.select()
			.from(t.ingredientCategory)
			.orderBy(asc(t.ingredientCategory.position), asc(t.ingredientCategory.id)),
		db.select().from(t.course).orderBy(asc(t.course.position), asc(t.course.id)),
		db.select().from(t.tool).orderBy(asc(t.tool.id)),
		db.select().from(t.unit).orderBy(asc(t.unit.id)),
		db.select().from(t.ingredient).orderBy(asc(t.ingredient.id)),
		db.select().from(t.ingredientMonth).orderBy(asc(t.ingredientMonth.month)),
		db.select().from(t.ingredientOrigin).orderBy(asc(t.ingredientOrigin.position)),
		db.select().from(t.ingredientAllergen).orderBy(asc(t.ingredientAllergen.allergen)),
		db.select({ id: t.ingredientPhoto.ingredientId }).from(t.ingredientPhoto),
		db.select().from(t.recipe).orderBy(asc(t.recipe.id)),
		db.select().from(t.recipeTool).orderBy(asc(t.recipeTool.position)),
		db.select().from(t.recipeIngredient).orderBy(asc(t.recipeIngredient.position)),
		db.select().from(t.recipeStep).orderBy(asc(t.recipeStep.position)),
		db.select({ id: t.recipePhoto.recipeId }).from(t.recipePhoto)
	]);

/** A list in the form of the files of a content folder: one `{id: ..., name: ...}` per line. */
function listToYaml(entries: { id: string; name: string; plural?: string | null }[]) {
	const doc = new Document(
		entries.map(({ id, name, plural }) => ({ id, name, ...(plural && { plural }) })),
		{ version: '1.2' }
	);
	if (isSeq(doc.contents)) for (const item of doc.contents.items) if (isMap(item)) item.flow = true;
	return doc.toString({ lineWidth: 0, flowCollectionPadding: false });
}

/**
 * Writes the photo in both formats: the stored bytes as they are, the other converted from them. When `previous`
 * holds the same stored file and its twin, the twin is kept, so a new `sharp` does not rewrite every photo.
 */
async function writePhoto(bytes: Buffer, path: string, previous?: string) {
	const { format } = await sharp(bytes).metadata();
	if (format !== 'webp' && format !== 'jpeg') throw new Error(`it is a ${format} image`);
	const [stored, other] = format === 'webp' ? ['webp', 'jpg'] : ['jpg', 'webp'];
	const old = (ext: string) => previous && `${previous}.${ext}`;
	const keep =
		previous &&
		existsSync(old(stored)!) &&
		existsSync(old(other)!) &&
		readFileSync(old(stored)!).equals(bytes);
	const image = sharp(bytes).autoOrient();
	const twin = keep
		? readFileSync(old(other)!)
		: await (
				other === 'jpg'
					? image.flatten({ background: 'white' }).jpeg({ quality: 90 })
					: image.webp({ quality: 90 })
			).toBuffer();
	writeFileSync(`${path}.${stored}`, bytes);
	writeFileSync(`${path}.${other}`, twin);
}

/**
 * Writes the content of the database to `out`, laid out as a content folder; only the content tables are read.
 * `previous` is the folder of the last backup. Throws on an empty database, so that it does not empty the backup.
 */
export async function exportContent(db: Db, out: string, previous?: string) {
	const [
		categories,
		courses,
		tools,
		units,
		ingredients,
		months,
		origins,
		allergens,
		ingredientPhotos,
		recipes,
		recipeTools,
		lines,
		steps,
		recipePhotos
	] = await read(db);
	if (!recipes.length && !ingredients.length)
		throw new Error('the database has no recipe and no ingredient');

	for (const dir of ['recipes', 'ingredients', 'photos/recipes', 'photos/ingredients'])
		mkdirSync(join(out, dir), { recursive: true });
	const write = (file: string, text: string) => writeFileSync(join(out, file), text);
	write(listFiles.categories, listToYaml(categories));
	write(listFiles.courses, listToYaml(courses));
	write(listFiles.tools, listToYaml(tools));
	write(listFiles.units, listToYaml(units));

	for (const i of ingredients) {
		const own = <T extends { ingredientId: string }>(rows: T[]) =>
			rows.filter((r) => r.ingredientId === i.id);
		write(
			`ingredients/${i.id}.yaml`,
			ingredientToYaml({
				name: i.name,
				category: i.categoryId,
				cost: i.cost,
				diet: i.diet,
				description: i.description ?? undefined,
				months: own(months).map((r) => r.month),
				origin: own(origins).map((r) => r.country as never),
				allergens:
					allergenState({ allergens: own(allergens), noAllergens: i.noAllergens }) === 'none'
						? [noAllergensValue]
						: own(allergens).map((r) => r.allergen)
			})
		);
	}
	for (const r of recipes) {
		const own = <T extends { recipeId: string }>(rows: T[]) =>
			rows.filter((row) => row.recipeId === r.id);
		const draft = {
			title: r.title,
			index_title: r.indexTitle ?? undefined,
			description: r.description,
			servings: r.servings,
			prep_minutes: r.prepMinutes,
			cook_minutes: r.cookMinutes ?? undefined,
			difficulty: r.difficulty,
			course: r.courseId,
			source: r.source ?? undefined,
			link: r.link ?? undefined,
			notes: r.notes ?? undefined,
			tools: own(recipeTools).map((row) => row.toolId),
			ingredients: own(lines).map((l) => ({
				ingredient: l.ingredientId,
				quantity: l.quantity ?? undefined,
				unit: l.unitId ?? undefined,
				note: l.note ?? undefined,
				group: l.group ?? undefined
			})),
			steps: own(steps).map((s) => ({ text: s.text, group: s.group ?? undefined })),
			lines_grouped: true,
			steps_grouped: true,
			new_ingredients: {}
		};
		write(`recipes/${r.id}.yaml`, recipeToYaml(draft, r.author));
	}

	// One query per photo, to keep the responses small: content is never edited from the site.
	const photos = [
		['recipe', recipePhotos, t.recipePhoto, t.recipePhoto.recipeId],
		['ingredient', ingredientPhotos, t.ingredientPhoto, t.ingredientPhoto.ingredientId]
	] as const;
	for (const [kind, ids, table, idColumn] of photos)
		for (const { id } of ids) {
			const [row] = await db.select({ data: table.data }).from(table).where(eq(idColumn, id));
			const file = `photos/${kind}s/${id}`;
			try {
				await writePhoto(
					Buffer.from(row.data, 'base64'),
					join(out, file),
					previous && join(previous, file)
				);
			} catch (e) {
				throw new Error(`the photo of ${kind} '${id}' cannot be converted: ${String(e)}`, {
					cause: e
				});
			}
		}
}
