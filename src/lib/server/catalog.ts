import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { byIndexKey, cardIngredients } from '../card-index.ts';
import type { CountryCode } from '../content-codes.ts';
import { allergenState } from '../ingredient-view.ts';
import { recipeDiet } from '../recipe-view.ts';
import { byName } from '../sort.ts';
import type { Db } from './db/index.ts';
import {
	ingredient,
	ingredientAllergen,
	ingredientCategory,
	ingredientMonth,
	ingredientOrigin,
	course,
	recipe,
	recipeIngredient,
	recipeStep,
	recipeTool,
	tool,
	unit
} from './db/schema.ts';

/** Every ingredient but the deleted ones, in Italian alphabetical order of its name. */
export const listIngredients = async (db: Db) =>
	(
		await db
			.select({ id: ingredient.id, name: ingredient.name })
			.from(ingredient)
			.where(eq(ingredient.deleted, false))
	).sort(byName);

/** One ingredient with its category name, months, origin, allergens and the recipes using it; `undefined` when unknown. */
export const getIngredient = async (db: Db, id: string) => {
	const [[row], months, origin, allergens, recipes] = await db.batch([
		db
			// A batch reads rows as objects: two columns with the same name would become one, so one gets an alias.
			.select({
				ingredient,
				categoryName: sql<string>`${ingredientCategory.name}`.as('category_name')
			})
			.from(ingredient)
			.innerJoin(ingredientCategory, eq(ingredient.categoryId, ingredientCategory.id))
			.where(eq(ingredient.id, id)),
		db
			.select({ month: ingredientMonth.month })
			.from(ingredientMonth)
			.where(eq(ingredientMonth.ingredientId, id))
			.orderBy(asc(ingredientMonth.month)),
		db
			.select({ country: ingredientOrigin.country })
			.from(ingredientOrigin)
			.where(eq(ingredientOrigin.ingredientId, id))
			.orderBy(asc(ingredientOrigin.position)),
		db
			.select({ allergen: ingredientAllergen.allergen })
			.from(ingredientAllergen)
			.where(eq(ingredientAllergen.ingredientId, id)),
		db
			.selectDistinct({ id: recipe.id, name: recipe.title })
			.from(recipeIngredient)
			.innerJoin(recipe, eq(recipeIngredient.recipeId, recipe.id))
			.where(eq(recipeIngredient.ingredientId, id))
	]);
	if (!row) return undefined;
	return {
		...row.ingredient,
		categoryName: row.categoryName,
		months: months.map((r) => r.month),
		// The import only accepts the codes of the list.
		origin: origin.map((r) => r.country as CountryCode),
		allergens: allergens.map((r) => r.allergen),
		recipes: recipes.sort(byName).map(({ id, name }) => ({ id, title: name }))
	};
};

/** What the ingredient card shows of the given ingredients; a deleted one has none. */
export const listIngredientCards = async (db: Db, ids: string[]) => {
	// One JSON parameter: D1 takes at most 100 per statement.
	const asked = sql`(select value from json_each(${JSON.stringify(ids)}))`;
	const [rows, allergens] = await db.batch([
		db
			.select({
				id: ingredient.id,
				name: ingredient.name,
				// An alias for the reason given in `getIngredient`.
				categoryName: sql<string>`${ingredientCategory.name}`.as('category_name'),
				diet: ingredient.diet,
				cost: ingredient.cost,
				photo: ingredient.photo,
				noAllergens: ingredient.noAllergens
			})
			.from(ingredient)
			.innerJoin(ingredientCategory, eq(ingredient.categoryId, ingredientCategory.id))
			.where(and(inArray(ingredient.id, asked), eq(ingredient.deleted, false))),
		db.select().from(ingredientAllergen).where(inArray(ingredientAllergen.ingredientId, asked))
	]);
	return rows.map((i) => ({
		...i,
		allergens: allergens.filter((a) => a.ingredientId === i.id).map((a) => a.allergen)
	}));
};

export type IngredientCardData = Awaited<ReturnType<typeof listIngredientCards>>[number];

/** The queries `assembleRecipes` needs, for one recipe or, without `id`, for all: always the same number. */
const recipeQueries = (db: Db, id?: string) =>
	[
		db
			.select({ recipe, courseName: course.name })
			.from(recipe)
			.innerJoin(course, eq(recipe.courseId, course.id))
			.where(id === undefined ? undefined : eq(recipe.id, id)),
		db
			.select({
				recipeId: recipeIngredient.recipeId,
				id: ingredient.id,
				name: ingredient.name,
				diet: ingredient.diet,
				noAllergens: ingredient.noAllergens,
				deleted: ingredient.deleted,
				quantity: recipeIngredient.quantity,
				// An alias for the reason given in `getIngredient`.
				unitName: sql<string | null>`${unit.name}`.as('unit_name'),
				unitPlural: unit.plural,
				note: recipeIngredient.note,
				group: recipeIngredient.group
			})
			.from(recipeIngredient)
			.innerJoin(ingredient, eq(recipeIngredient.ingredientId, ingredient.id))
			.leftJoin(unit, eq(recipeIngredient.unitId, unit.id))
			.where(id === undefined ? undefined : eq(recipeIngredient.recipeId, id))
			.orderBy(asc(recipeIngredient.position)),
		db
			.select({ recipeId: recipeTool.recipeId, name: tool.name })
			.from(recipeTool)
			.innerJoin(tool, eq(recipeTool.toolId, tool.id))
			.where(id === undefined ? undefined : eq(recipeTool.recipeId, id))
			.orderBy(asc(recipeTool.position)),
		db
			.select({
				recipeId: recipeIngredient.recipeId,
				ingredientId: recipeIngredient.ingredientId,
				allergen: ingredientAllergen.allergen
			})
			.from(recipeIngredient)
			.innerJoin(
				ingredientAllergen,
				eq(recipeIngredient.ingredientId, ingredientAllergen.ingredientId)
			)
			.where(id === undefined ? undefined : eq(recipeIngredient.recipeId, id))
			.orderBy(asc(ingredientAllergen.ingredientId), asc(ingredientAllergen.allergen))
	] as const;

type Rows<Q extends readonly PromiseLike<unknown>[]> = {
	readonly [K in keyof Q]: Awaited<Q[K]>;
};

/**
 * The recipes of the rows of `recipeQueries`, with the allergens of their ingredients and their derived diet. The
 * lines of deleted ingredients are kept and marked; allergens and diet count only the others.
 */
function assembleRecipes(rows: Rows<ReturnType<typeof recipeQueries>>) {
	const [recipes, lines, tools, allergens] = rows;
	const linesOf = Map.groupBy(lines, (r) => r.recipeId);
	const toolsOf = Map.groupBy(tools, (r) => r.recipeId);
	const allergensOf = Map.groupBy(allergens, (r) => r.recipeId);
	return recipes.map(({ recipe, courseName }) => {
		const ingredients = linesOf.get(recipe.id) ?? [];
		const present = ingredients.filter((i) => !i.deleted);
		const presentIds = new Set(present.map((i) => i.id));
		const listed = (allergensOf.get(recipe.id) ?? []).filter((r) => presentIds.has(r.ingredientId));
		const withRows = new Set(listed.map((r) => r.ingredientId));
		const unstated = present.filter(
			(i) =>
				allergenState({
					allergens: withRows.has(i.id) ? [i.id] : [],
					noAllergens: i.noAllergens
				}) === 'unstated'
		);
		/** Each name once, in Italian order: an ingredient can be on several lines. */
		const namesOf = (lines: typeof ingredients) =>
			[...new Map(lines.map((i) => [i.id, i])).values()].sort(byName).map((i) => i.name);
		return {
			...recipe,
			courseName,
			tools: (toolsOf.get(recipe.id) ?? []).map((r) => r.name),
			ingredients: ingredients.map((i) => ({
				id: i.id,
				name: i.name,
				quantity: i.quantity,
				unit: i.unitName === null ? null : { name: i.unitName, plural: i.unitPlural },
				note: i.note,
				group: i.group,
				...(i.deleted && { missing: true })
			})),
			missingIngredients: namesOf(ingredients.filter((i) => i.deleted)),
			allergens: [...new Set(listed.map((r) => r.allergen))],
			unstatedAllergens: namesOf(unstated),
			diet: recipeDiet(present.map((i) => i.diet))
		};
	});
}

/** One recipe with its course name, tools, lines and steps in written order, the allergens of its ingredients and its derived diet; `undefined` when unknown. */
export const getRecipe = async (db: Db, id: string) => {
	const [recipes, lines, tools, allergens, steps] = await db.batch([
		...recipeQueries(db, id),
		db
			.select({ text: recipeStep.text, group: recipeStep.group })
			.from(recipeStep)
			.where(eq(recipeStep.recipeId, id))
			.orderBy(asc(recipeStep.position))
	]);
	const [found] = assembleRecipes([recipes, lines, tools, allergens]);
	return found && { ...found, steps };
};

/** Every recipe as the data of its tab and its index card, in index-key order. */
export const listCards = async (db: Db) =>
	assembleRecipes(await db.batch(recipeQueries(db)))
		.map((r) => ({
			id: r.id,
			title: r.title,
			indexTitle: r.indexTitle,
			diet: r.diet,
			photo: r.photo,
			courseName: r.courseName,
			prepMinutes: r.prepMinutes,
			cookMinutes: r.cookMinutes,
			difficulty: r.difficulty,
			tools: r.tools,
			allergens: r.allergens,
			unstatedAllergens: r.unstatedAllergens,
			missingIngredients: r.missingIngredients,
			ingredients: cardIngredients(r.ingredients)
		}))
		.sort(byIndexKey);

export type Card = Awaited<ReturnType<typeof listCards>>[number];
