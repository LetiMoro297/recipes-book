import { byName } from '../sort.ts';
import type { Db } from './db/index.ts';
import { ingredient, recipe } from './db/schema.ts';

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
