import type { AllergenAnswer, Cost, CountryCode, Diet } from '../content-codes.ts';
import { idFromName } from './id.ts';
import type { NewEntries } from './new-entries.ts';

// Keys are the YAML keys of the content files; a skipped optional value is left undefined.

export type LineDraft = {
	ingredient?: string;
	quantity?: number;
	unit?: string;
	note?: string;
	group?: string;
};

export type StepDraft = { group?: string; text?: string };

export type RecipeDraft = {
	title?: string;
	index_title?: string;
	description?: string;
	servings?: number;
	prep_minutes?: number;
	cook_minutes?: number;
	difficulty?: number;
	course?: string;
	source?: string;
	link?: string;
	notes?: string;
	tools?: string[];
	ingredients: LineDraft[];
	steps: StepDraft[];
	lines_grouped: boolean;
	steps_grouped: boolean;
	/** New ingredients registered by `addNewIngredient`: id → name. */
	new_ingredients: Record<string, string>;
	/** Courses, units and tools this recipe adds, and the categories of its new ingredients. */
	new_entries?: NewEntries;
};

export type IngredientDraft = {
	name?: string;
	category?: string;
	cost?: Cost;
	diet?: Diet;
	description?: string;
	months?: number[];
	origin?: CountryCode[];
	allergens?: AllergenAnswer[];
	/** The category this ingredient adds. */
	new_entries?: NewEntries;
};

export const emptyRecipeDraft = (): RecipeDraft => ({
	ingredients: [],
	steps: [],
	lines_grouped: false,
	steps_grouped: false,
	new_ingredients: {}
});

export const emptyIngredientDraft = (): IngredientDraft => ({});

const isRecipe = (draft: RecipeDraft | IngredientDraft): draft is RecipeDraft => 'steps' in draft;

/** The id of a draft, from its current title or name. */
export const draftId = (draft: RecipeDraft | IngredientDraft) =>
	idFromName((isRecipe(draft) ? draft.title : draft.name) ?? '');

/** Registers a new ingredient in the recipe and returns its id, for the line that uses it. */
export function addNewIngredient(recipe: RecipeDraft, name: string) {
	const id = idFromName(name);
	if (id) recipe.new_ingredients[id] = name.trim();
	return id;
}

/** The registered new ingredients used by a line, not existing and with no draft yet, in order of first use. */
export function pendingIngredients(
	recipe: RecipeDraft,
	existingIds: Iterable<string>,
	ingredients: IngredientDraft[]
) {
	const skip = new Set([...existingIds, ...ingredients.map(draftId)]);
	const pending: { id: string; name: string }[] = [];
	for (const { ingredient: id } of recipe.ingredients) {
		if (id && Object.hasOwn(recipe.new_ingredients, id) && !skip.has(id)) {
			skip.add(id);
			pending.push({ id, name: recipe.new_ingredients[id] });
		}
	}
	return pending;
}
