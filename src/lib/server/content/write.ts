import type { Db } from '../db/index.ts';
import * as t from '../db/schema.ts';
import type { Content } from './types.ts';

/** Replaces the whole content of the database in one transaction (rolled back on any failure). */
export function replaceContent(db: Db, c: Content) {
	db.transaction((tx) => {
		for (const table of [
			t.recipeStep,
			t.recipeIngredient,
			t.recipeTool,
			t.recipe,
			t.ingredientAllergen,
			t.ingredientOrigin,
			t.ingredientMonth,
			t.ingredient,
			t.tool,
			t.unit,
			t.course,
			t.ingredientCategory
		]) {
			tx.delete(table).run();
		}

		for (const [position, e] of c.categories.entries()) {
			tx.insert(t.ingredientCategory)
				.values({ ...e, position })
				.run();
		}
		for (const [position, e] of c.courses.entries()) {
			tx.insert(t.course)
				.values({ ...e, position })
				.run();
		}
		for (const e of c.tools) tx.insert(t.tool).values(e).run();
		for (const e of c.units) tx.insert(t.unit).values(e).run(); // `plural` is optional: null when absent

		for (const { months, origin, allergens, ...row } of c.ingredients) {
			tx.insert(t.ingredient).values(row).run();
			for (const month of months)
				tx.insert(t.ingredientMonth).values({ ingredientId: row.id, month }).run();
			for (const [position, country] of origin.entries()) {
				tx.insert(t.ingredientOrigin).values({ ingredientId: row.id, position, country }).run();
			}
			for (const allergen of allergens) {
				tx.insert(t.ingredientAllergen).values({ ingredientId: row.id, allergen }).run();
			}
		}

		for (const { tools, lines, steps, ...row } of c.recipes) {
			tx.insert(t.recipe).values(row).run();
			for (const [position, toolId] of tools.entries()) {
				tx.insert(t.recipeTool).values({ recipeId: row.id, position, toolId }).run();
			}
			for (const [position, line] of lines.entries()) {
				tx.insert(t.recipeIngredient)
					.values({ recipeId: row.id, position, ...line, group: line.group ?? null })
					.run();
			}
			for (const [position, step] of steps.entries()) {
				tx.insert(t.recipeStep)
					.values({ recipeId: row.id, position, text: step.text, group: step.group ?? null })
					.run();
			}
		}
	});
}
