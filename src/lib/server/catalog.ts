import { asc, eq } from 'drizzle-orm';
import type { CountryCode } from '../content-codes.ts';
import { byName } from '../sort.ts';
import type { Db } from './db/index.ts';
import {
	ingredient,
	ingredientAllergen,
	ingredientCategory,
	ingredientMonth,
	ingredientOrigin,
	recipe,
	recipeIngredient
} from './db/schema.ts';

/** Every recipe, in Italian alphabetical order of its title. */
export const listRecipes = (db: Db) =>
	db
		.select({ id: recipe.id, name: recipe.title })
		.from(recipe)
		.all()
		.sort(byName)
		.map(({ id, name }) => ({ id, title: name }));

/** Every ingredient, in Italian alphabetical order of its name. */
export const listIngredients = (db: Db) =>
	db.select({ id: ingredient.id, name: ingredient.name }).from(ingredient).all().sort(byName);

/** One ingredient with its category name, months, origin, allergens and the recipes using it; `undefined` when unknown. */
export const getIngredient = (db: Db, id: string) => {
	const row = db
		.select({ ingredient, categoryName: ingredientCategory.name })
		.from(ingredient)
		.innerJoin(ingredientCategory, eq(ingredient.categoryId, ingredientCategory.id))
		.where(eq(ingredient.id, id))
		.get();
	if (!row) return undefined;
	return {
		...row.ingredient,
		categoryName: row.categoryName,
		months: db
			.select({ month: ingredientMonth.month })
			.from(ingredientMonth)
			.where(eq(ingredientMonth.ingredientId, id))
			.orderBy(asc(ingredientMonth.month))
			.all()
			.map((r) => r.month),
		origin: db
			.select({ country: ingredientOrigin.country })
			.from(ingredientOrigin)
			.where(eq(ingredientOrigin.ingredientId, id))
			.orderBy(asc(ingredientOrigin.position))
			.all()
			// The import only accepts the codes of the list.
			.map((r) => r.country as CountryCode),
		allergens: db
			.select({ allergen: ingredientAllergen.allergen })
			.from(ingredientAllergen)
			.where(eq(ingredientAllergen.ingredientId, id))
			.all()
			.map((r) => r.allergen),
		recipes: db
			.selectDistinct({ id: recipe.id, name: recipe.title })
			.from(recipeIngredient)
			.innerJoin(recipe, eq(recipeIngredient.recipeId, recipe.id))
			.where(eq(recipeIngredient.ingredientId, id))
			.all()
			.sort(byName)
			.map(({ id, name }) => ({ id, title: name }))
	};
};
