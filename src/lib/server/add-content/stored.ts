import { asc, eq } from 'drizzle-orm';
import type { LineDraft, RecipeDraft, StepDraft } from '../../add-content/draft.ts';
import type { StoredItem } from '../../add-content/wizard-state.svelte.ts';
import { photoPath } from '../../urls.ts';
import type { Db } from '../db/index.ts';
import { recipe, recipeIngredient, recipeStep, recipeTool } from '../db/schema.ts';

type RecipeRows = {
	recipe: typeof recipe.$inferSelect;
	/** In order of position, as the lines and the steps. */
	tools: (typeof recipeTool.$inferSelect)[];
	lines: (typeof recipeIngredient.$inferSelect)[];
	steps: (typeof recipeStep.$inferSelect)[];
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
