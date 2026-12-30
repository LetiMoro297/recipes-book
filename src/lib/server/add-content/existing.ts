import { eq } from 'drizzle-orm';
import type { Db } from '../db/index.ts';
import { ingredient, recipe } from '../db/schema.ts';

/**
 * What the check of an addition compares with: every ingredient, whether the id of the recipe is taken and, for an
 * edit, the version of the recipe that has it or of each ingredient.
 */
export type Existing = {
	ingredients: { id: string; name: string; version?: number; deleted?: boolean }[];
	recipeExists: boolean;
	recipeVersion?: number;
};

/** Reads it in one database call. */
export async function readExisting(db: Db, recipeId = ''): Promise<Existing> {
	const [ingredients, recipes] = await db.batch([
		db
			.select({
				id: ingredient.id,
				name: ingredient.name,
				version: ingredient.version,
				deleted: ingredient.deleted
			})
			.from(ingredient),
		db.select({ version: recipe.version }).from(recipe).where(eq(recipe.id, recipeId))
	]);
	return { ingredients, recipeExists: recipes.length > 0, recipeVersion: recipes[0]?.version };
}
