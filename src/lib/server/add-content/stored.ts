import { and, asc, eq } from 'drizzle-orm';
import type {
	IngredientDraft,
	LineDraft,
	RecipeDraft,
	StepDraft
} from '../../add-content/draft.ts';
import type { StoredItem } from '../../add-content/wizard-state.svelte.ts';
import { noAllergensValue } from '../../content-codes.ts';
import { allergenState } from '../../ingredient-view.ts';
import { photoPath } from '../../urls.ts';
import type { Db } from '../db/index.ts';
import {
	ingredient,
	ingredientAllergen,
	ingredientMonth,
	ingredientOrigin,
	recipe,
	recipeIngredient,
	recipeStep,
	recipeTool
} from '../db/schema.ts';

type RecipeRows = {
	recipe: typeof recipe.$inferSelect;
	/** In order of position, as the lines and the steps. */
	tools: (typeof recipeTool.$inferSelect)[];
	lines: (typeof recipeIngredient.$inferSelect)[];
	steps: (typeof recipeStep.$inferSelect)[];
};

type IngredientRows = {
	ingredient: typeof ingredient.$inferSelect;
	months: (typeof ingredientMonth.$inferSelect)[];
	/** In order of position. */
	origins: (typeof ingredientOrigin.$inferSelect)[];
	allergens: (typeof ingredientAllergen.$inferSelect)[];
};

/** The answers without the null ones, which a draft leaves out. */
const present = (answers: Record<string, unknown>) =>
	Object.fromEntries(Object.entries(answers).filter(([, v]) => v !== null));

/** The draft whose save gives these rows. Nothing is checked: a value no longer allowed is kept, for the save to refuse. */
export const recipeDraftOf = ({ recipe: r, tools, lines, steps }: RecipeRows) =>
	({
		...present({
			title: r.title,
			index_title: r.indexTitle,
			description: r.description,
			servings: r.servings,
			prep_minutes: r.prepMinutes,
			cook_minutes: r.cookMinutes,
			difficulty: r.difficulty,
			course: r.courseId,
			source: r.source,
			link: r.link,
			notes: r.notes,
			tools: tools.length ? tools.map((t) => t.toolId) : null
		}),
		ingredients: lines.map((l): LineDraft =>
			present({
				ingredient: l.ingredientId,
				quantity: l.quantity,
				unit: l.unitId,
				note: l.note,
				group: l.group
			})
		),
		steps: steps.map((s): StepDraft => present({ text: s.text, group: s.group })),
		lines_grouped: lines.some((l) => l.group !== null),
		steps_grouped: steps.some((s) => s.group !== null),
		new_ingredients: {}
	}) as RecipeDraft;

/** A recipe as its edit starts from it, in one database call; `undefined` when unknown. */
export async function readRecipeToEdit(db: Db, id: string): Promise<StoredItem | undefined> {
	const [[found], tools, lines, steps] = await db.batch([
		db.select().from(recipe).where(eq(recipe.id, id)),
		db
			.select()
			.from(recipeTool)
			.where(eq(recipeTool.recipeId, id))
			.orderBy(asc(recipeTool.position)),
		db
			.select()
			.from(recipeIngredient)
			.where(eq(recipeIngredient.recipeId, id))
			.orderBy(asc(recipeIngredient.position)),
		db
			.select()
			.from(recipeStep)
			.where(eq(recipeStep.recipeId, id))
			.orderBy(asc(recipeStep.position))
	]);
	return (
		found && {
			id,
			version: found.version,
			draft: recipeDraftOf({ recipe: found, tools, lines, steps }),
			photo: photoPath('recipes', found)
		}
	);
}

/** As `recipeDraftOf`, for an ingredient. */
export const ingredientDraftOf = ({ ingredient: i, months, origins, allergens }: IngredientRows) =>
	present({
		name: i.name,
		category: i.categoryId,
		cost: i.cost,
		diet: i.diet,
		description: i.description,
		months: months.length ? months.map((m) => m.month) : null,
		origin: origins.length ? origins.map((o) => o.country) : null,
		allergens:
			allergenState({ allergens, noAllergens: i.noAllergens }) === 'none'
				? [noAllergensValue]
				: allergens.length
					? allergens.map((a) => a.allergen)
					: null
	}) as IngredientDraft;

/** As `readRecipeToEdit`, for an ingredient. */
export async function readIngredientToEdit(db: Db, id: string): Promise<StoredItem | undefined> {
	const [[found], months, origins, allergens] = await db.batch([
		db
			.select()
			.from(ingredient)
			.where(and(eq(ingredient.id, id), eq(ingredient.deleted, false))),
		db
			.select()
			.from(ingredientMonth)
			.where(eq(ingredientMonth.ingredientId, id))
			.orderBy(asc(ingredientMonth.month)),
		db
			.select()
			.from(ingredientOrigin)
			.where(eq(ingredientOrigin.ingredientId, id))
			.orderBy(asc(ingredientOrigin.position)),
		db
			.select()
			.from(ingredientAllergen)
			.where(eq(ingredientAllergen.ingredientId, id))
			.orderBy(asc(ingredientAllergen.allergen))
	]);
	return (
		found && {
			id,
			version: found.version,
			draft: ingredientDraftOf({ ingredient: found, months, origins, allergens }),
			photo: photoPath('ingredients', found)
		}
	);
}
