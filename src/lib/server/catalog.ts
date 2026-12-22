import { asc, eq, inArray } from 'drizzle-orm';
import { byIndexKey, cardIngredients } from '../card-index.ts';
import type { CountryCode } from '../content-codes.ts';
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

/** What the ingredient card shows of the given ingredients. */
export const listIngredientCards = (db: Db, ids: string[]) => {
	const allergens = db
		.select()
		.from(ingredientAllergen)
		.where(inArray(ingredientAllergen.ingredientId, ids))
		.all();
	return db
		.select({
			id: ingredient.id,
			name: ingredient.name,
			categoryName: ingredientCategory.name,
			diet: ingredient.diet,
			cost: ingredient.cost,
			photo: ingredient.photo
		})
		.from(ingredient)
		.innerJoin(ingredientCategory, eq(ingredient.categoryId, ingredientCategory.id))
		.where(inArray(ingredient.id, ids))
		.all()
		.map((i) => ({
			...i,
			allergens: allergens.filter((a) => a.ingredientId === i.id).map((a) => a.allergen)
		}));
};

export type IngredientCardData = ReturnType<typeof listIngredientCards>[number];

/** One recipe with its course name, tools, lines and steps in written order, the allergens of its ingredients and its derived diet; `undefined` when unknown. */
export const getRecipe = (db: Db, id: string) => {
	const row = db
		.select({ recipe, courseName: course.name })
		.from(recipe)
		.innerJoin(course, eq(recipe.courseId, course.id))
		.where(eq(recipe.id, id))
		.get();
	if (!row) return undefined;
	const ingredients = db
		.select({
			id: ingredient.id,
			name: ingredient.name,
			diet: ingredient.diet,
			quantity: recipeIngredient.quantity,
			unitName: unit.name,
			unitPlural: unit.plural,
			note: recipeIngredient.note,
			group: recipeIngredient.group
		})
		.from(recipeIngredient)
		.innerJoin(ingredient, eq(recipeIngredient.ingredientId, ingredient.id))
		.leftJoin(unit, eq(recipeIngredient.unitId, unit.id))
		.where(eq(recipeIngredient.recipeId, id))
		.orderBy(asc(recipeIngredient.position))
		.all();
	const ids = ingredients.map((i) => i.id);
	return {
		...row.recipe,
		courseName: row.courseName,
		tools: db
			.select({ name: tool.name })
			.from(recipeTool)
			.innerJoin(tool, eq(recipeTool.toolId, tool.id))
			.where(eq(recipeTool.recipeId, id))
			.orderBy(asc(recipeTool.position))
			.all()
			.map((r) => r.name),
		ingredients: ingredients.map((i) => ({
			id: i.id,
			name: i.name,
			quantity: i.quantity,
			unit: i.unitName === null ? null : { name: i.unitName, plural: i.unitPlural },
			note: i.note,
			group: i.group
		})),
		steps: db
			.select({ text: recipeStep.text, group: recipeStep.group })
			.from(recipeStep)
			.where(eq(recipeStep.recipeId, id))
			.orderBy(asc(recipeStep.position))
			.all(),
		allergens: db
			.selectDistinct({ allergen: ingredientAllergen.allergen })
			.from(ingredientAllergen)
			.where(inArray(ingredientAllergen.ingredientId, ids))
			.all()
			.map((r) => r.allergen),
		diet: recipeDiet(ingredients.map((i) => i.diet))
	};
};

/** Every recipe as the data of its tab and its index card, in index-key order. */
export const listCards = (db: Db) =>
	db
		.select({ id: recipe.id })
		.from(recipe)
		.all()
		.map(({ id }) => {
			const r = getRecipe(db, id)!;
			return {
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
				ingredients: cardIngredients(r.ingredients)
			};
		})
		.sort(byIndexKey);

export type Card = ReturnType<typeof listCards>[number];
