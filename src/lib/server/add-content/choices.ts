import { and, asc, eq, inArray } from 'drizzle-orm';
import type { Choices } from '../../add-content/choices.ts';
import { byName } from '../../sort.ts';
import type { Db } from '../db/index.ts';
import {
	course,
	ingredient,
	ingredientCategory,
	recipeIngredient,
	tool,
	unit
} from '../db/schema.ts';

/**
 * The options of the choice fields, from the database only: courses and categories by position,
 * then id, the rest by name.
 * For the edit of a recipe, `recipeId` adds the deleted ingredients it uses (`kept`).
 */
export async function readChoices(db: Db, recipeId?: string): Promise<Choices> {
	const ordered = (t: typeof course | typeof ingredientCategory) =>
		db.select({ id: t.id, name: t.name }).from(t).orderBy(asc(t.position), asc(t.id));
	const ingredientNames = () =>
		db.select({ id: ingredient.id, name: ingredient.name }).from(ingredient);
	const used = db
		.select({ id: recipeIngredient.ingredientId })
		.from(recipeIngredient)
		.where(eq(recipeIngredient.recipeId, recipeId ?? ''));
	const [courses, categories, units, tools, ingredients, kept] = await db.batch([
		ordered(course),
		ordered(ingredientCategory),
		db.select({ id: unit.id, name: unit.name, plural: unit.plural }).from(unit),
		db.select({ id: tool.id, name: tool.name }).from(tool),
		ingredientNames().where(eq(ingredient.deleted, false)),
		ingredientNames().where(and(eq(ingredient.deleted, true), inArray(ingredient.id, used)))
	]);
	return {
		courses,
		categories,
		units: units.sort(byName).map(({ plural, ...u }) => ({ ...u, ...(plural && { plural }) })),
		tools: tools.sort(byName),
		ingredients: ingredients.sort(byName),
		...(kept.length && { kept })
	};
}
