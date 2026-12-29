import { eq, sql } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import type { NewEntries } from '../../add-content/new-entries.ts';
import type { Db } from '../db/index.ts';
import * as t from '../db/schema.ts';
import type { Content, Ingredient, Recipe } from './types.ts';

/** The tables of the content, each after those it refers to. */
export const contentTables = [
	t.ingredientCategory,
	t.course,
	t.tool,
	t.unit,
	t.ingredient,
	t.ingredientMonth,
	t.ingredientOrigin,
	t.ingredientAllergen,
	t.ingredientPhoto,
	t.recipe,
	t.recipeTool,
	t.recipeIngredient,
	t.recipeStep,
	t.recipePhoto
];

/** Whether any content table has a row. */
export async function hasContent(db: Db) {
	const any = sql.join(
		contentTables.map((table) => sql`exists (select 1 from ${table})`),
		sql` or `
	);
	return (await db.get<{ loaded: number }>(sql`select ${any} as loaded`)).loaded === 1;
}

/** The statements that write the tools, lines and steps of a recipe that has none. */
export const recipeChildren = (
	db: Db,
	recipeId: string,
	{ tools, lines, steps }: Pick<Recipe, 'tools' | 'lines' | 'steps'>
) => [
	...tools.map((toolId, position) =>
		db.insert(t.recipeTool).values({ recipeId, position, toolId })
	),
	...lines.map((line, position) =>
		db.insert(t.recipeIngredient).values({ recipeId, position, ...line })
	),
	...steps.map((step, position) => db.insert(t.recipeStep).values({ recipeId, position, ...step }))
];

/** The statements that write the months, origins and allergens of an ingredient that has none. */
export const ingredientChildren = (
	db: Db,
	ingredientId: string,
	{ months, origin, allergens }: Pick<Ingredient, 'months' | 'origin' | 'allergens'>
) => [
	...months.map((month) => db.insert(t.ingredientMonth).values({ ingredientId, month })),
	...origin.map((country, position) =>
		db.insert(t.ingredientOrigin).values({ ingredientId, position, country })
	),
	...allergens.map((allergen) => db.insert(t.ingredientAllergen).values({ ingredientId, allergen }))
];

/**
 * The statements that write a restored ingredient over its deleted row, but for what comes after the row. The name is
 * null, so refused, when the row is not deleted any more: someone else restored it.
 */
function restoreStatements(db: Db, row: typeof t.ingredient.$inferInsert) {
	const { id, ...values } = row;
	return [
		db
			.update(t.ingredient)
			.set({
				...values,
				// Null, not undefined: Drizzle would leave the old value.
				description: values.description ?? null,
				photo: values.photo ?? null,
				deleted: false,
				name: sql`(select ${values.name} from ${t.ingredient} where ${t.ingredient.id} = ${id} and ${t.ingredient.deleted})`
			})
			.where(eq(t.ingredient.id, id)),
		db.delete(t.ingredientMonth).where(eq(t.ingredientMonth.ingredientId, id)),
		db.delete(t.ingredientOrigin).where(eq(t.ingredientOrigin.ingredientId, id)),
		db.delete(t.ingredientAllergen).where(eq(t.ingredientAllergen.ingredientId, id)),
		db.delete(t.ingredientPhoto).where(eq(t.ingredientPhoto.ingredientId, id))
	];
}

/** The statements that write new list entries; courses and categories go after the existing ones. */
function entryStatements(
	db: Db,
	{ courses = {}, categories = {}, units = {}, tools = {} }: NewEntries
): BatchItem<'sqlite'>[] {
	// Read by the insert itself: right also for several entries of one batch.
	const last = (table: typeof t.course | typeof t.ingredientCategory) =>
		sql<number>`(select coalesce(max(${table.position}), -1) + 1 from ${table})`;
	return [
		...Object.entries(courses).map(([id, { name }]) =>
			db.insert(t.course).values({ id, name, position: last(t.course) })
		),
		...Object.entries(categories).map(([id, { name }]) =>
			db.insert(t.ingredientCategory).values({ id, name, position: last(t.ingredientCategory) })
		),
		...Object.entries(units).map(([id, e]) => db.insert(t.unit).values({ id, ...e })),
		...Object.entries(tools).map(([id, { name }]) => db.insert(t.tool).values({ id, name }))
	];
}

/** The statements that write new list entries, ingredients, then recipes, with their photos. */
export function contentStatements(
	db: Db,
	c: Pick<Content, 'ingredients' | 'recipes'> & { newEntries?: NewEntries }
) {
	// One row per statement: a statement has at most 100 parameters.
	const inserts = entryStatements(db, c.newEntries ?? {});
	for (const { months, origin, allergens, photoBytes, restores, ...row } of c.ingredients) {
		const ingredientId = row.id;
		inserts.push(
			...(restores ? restoreStatements(db, row) : [db.insert(t.ingredient).values(row)]),
			...ingredientChildren(db, ingredientId, { months, origin, allergens })
		);
		if (photoBytes) {
			const data = photoBytes.toBase64();
			inserts.push(db.insert(t.ingredientPhoto).values({ ingredientId, data }));
		}
	}
	for (const { tools, lines, steps, photoBytes, ...row } of c.recipes) {
		const recipeId = row.id;
		inserts.push(
			db.insert(t.recipe).values(row),
			...recipeChildren(db, recipeId, { tools, lines, steps })
		);
		if (photoBytes) {
			const data = photoBytes.toBase64();
			inserts.push(db.insert(t.recipePhoto).values({ recipeId, data }));
		}
	}
	return inserts;
}

/** Writes the whole content into the empty tables in one batch, which D1 commits all or nothing. */
export async function writeContent(db: Db, c: Content) {
	const inserts: BatchItem<'sqlite'>[] = [
		...c.categories.map((e, position) =>
			db.insert(t.ingredientCategory).values({ ...e, position })
		),
		...c.courses.map((e, position) => db.insert(t.course).values({ ...e, position })),
		...c.tools.map((e) => db.insert(t.tool).values(e)),
		...c.units.map((e) => db.insert(t.unit).values(e)), // `plural` is optional: null when absent
		...contentStatements(db, c)
	];
	// Never empty: valid content has at least one category.
	await db.batch(inserts as [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]]);
}
