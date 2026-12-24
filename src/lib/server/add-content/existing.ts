import { eq } from 'drizzle-orm';
import type { Db } from '../db/index.ts';
import { ingredient, recipe } from '../db/schema.ts';

/** What the check of an addition compares with: every ingredient, and whether the id of the new recipe is taken. */
export type Existing = { ingredients: { id: string; name: string }[]; recipeExists: boolean };

/** Reads it in one database call. */
export async function readExisting(db: Db, recipeId = ''): Promise<Existing> {
	const [ingredients, recipes] = await db.batch([
		db.select({ id: ingredient.id, name: ingredient.name }).from(ingredient),
		db.select({ id: recipe.id }).from(recipe).where(eq(recipe.id, recipeId))
	]);
	return { ingredients, recipeExists: recipes.length > 0 };
}
