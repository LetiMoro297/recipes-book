import { draftId } from '../../add-content/draft.ts';
import { idFromName } from '../../add-content/id.ts';
import type { IngredientDraft, RecipeDraft } from '../../add-content/draft.ts';
import type { NewEntries } from '../../add-content/new-entries.ts';
import type { PageError } from '../../add-content/page-error.ts';
import { indexKey, indexLetter } from '../../index-key.ts';
import { splitAllergens } from '../../ingredient-view.ts';
import {
	exclusiveChoiceError,
	idExistsError,
	idRepeatedError,
	indexLetterError,
	indexTitleError,
	justAddedError,
	nameExistsError,
	noAllergensLabel,
	noIdError,
	repeatedChoiceError
} from '../../labels.ts';
import type { Ingredient, Recipe } from '../content/types.ts';
import type { Existing } from './existing.ts';

/**
 * A recipe with the ingredients it creates, or one ingredient alone, as the parsers of `submit.ts` give them.
 * `editing` is the id of the existing item that `recipe`, or without it the one ingredient, replaces: it keeps it
 * whatever the title or name. A new ingredient with the name of a deleted one restores it: its row takes that id
 * and `restores`, and so do the recipe's lines.
 * `newEntries` are the list entries they use and do not exist yet.
 */
export type Addition = {
	recipe?: RecipeDraft;
	ingredients: IngredientDraft[];
	editing?: string;
	newEntries?: NewEntries;
};
export type Rows = { recipes: Recipe[]; ingredients: Ingredient[]; newEntries?: NewEntries };
export type CheckResult = { ok: true; rows: Rows } | { ok: false; errors: PageError[] };

const repeats = (values: unknown[] = []) => new Set(values).size < values.length;

// The parsers made sure that the required answers are there.
const ingredientRow = (d: IngredientDraft, id = draftId(d)): Ingredient => ({
	id,
	name: d.name!,
	categoryId: d.category!,
	cost: d.cost!,
	diet: d.diet!,
	description: d.description,
	months: d.months ?? [],
	origin: d.origin ?? [],
	...splitAllergens(d.allergens)
});
const recipeRow = (d: RecipeDraft, ids: Map<string, string>, id = draftId(d)): Recipe => ({
	id,
	title: d.title!,
	indexTitle: d.index_title,
	description: d.description!,
	servings: d.servings!,
	prepMinutes: d.prep_minutes!,
	cookMinutes: d.cook_minutes,
	difficulty: d.difficulty!,
	courseId: d.course!,
	source: d.source,
	link: d.link,
	notes: d.notes,
	tools: d.tools ?? [],
	lines: d.ingredients.map((l) => ({
		ingredientId: ids.get(l.ingredient!) ?? l.ingredient!,
		quantity: l.quantity,
		unitId: l.unit,
		note: l.note,
		group: l.group
	})),
	steps: d.steps.map((s) => ({ text: s.text!, group: s.group }))
});

function recipeErrors(d: RecipeDraft, { recipeExists }: Existing, editing?: string): PageError[] {
	const id = draftId(d);
	const errors: PageError[] = [];
	if (!id) errors.push({ field: 'title', message: noIdError });
	else if (recipeExists && !editing) errors.push({ field: 'title', message: idExistsError(id) });
	if (d.index_title && !d.title!.includes(d.index_title))
		errors.push({ field: 'index_title', message: indexTitleError });
	else if (id && !indexLetter(indexKey(d.title!, d.index_title)))
		errors.push({ field: d.index_title ? 'index_title' : 'title', message: indexLetterError });
	if (repeats(d.tools)) errors.push({ field: 'tools', message: repeatedChoiceError });
	return errors;
}

/**
 * The rows of an addition already parsed, or all its Italian errors: the rules that need the existing content or more
 * than one answer, with the same verdict as the import. `retry` says that a write has just failed, with the ids it
 * was restoring: a new ingredient of a recipe that exists, or one of those no longer deleted, was then added by
 * someone else in the meantime. Reads and writes nothing.
 */
export function checkAddition(
	{ recipe, ingredients, editing, newEntries }: Addition,
	existing: Existing,
	retry?: Set<string>
): CheckResult {
	const edited = recipe ? undefined : editing;
	const others = existing.ingredients.filter((i) => i.id !== edited);
	const existingIds = new Set(others.map((i) => i.id));
	const names = new Set(others.map((i) => i.name.toLowerCase()));
	// A typed name is looked up by its id: it must not be the one of another ingredient's name.
	const nameIds = new Set(others.map((i) => idFromName(i.name)));
	const newIds = new Set<string>();
	/** Draft id → stored id, of the ingredients restored. */
	const restored = new Map<string, string>();
	const errors = recipe ? recipeErrors(recipe, existing, editing) : [];

	for (const [i, d] of ingredients.entries()) {
		const id = draftId(d);
		const name = d.name!;
		let nameError: string | undefined;
		const taken = names.has(name.toLowerCase());
		const sameName = edited ? undefined : others.find((o) => idFromName(o.name) === id);
		const justRestored = !!sameName && !sameName.deleted && !!retry?.has(sameName.id);
		if (!id) nameError = noIdError;
		else if (justRestored) nameError = justAddedError(name);
		else if (sameName?.deleted) {
			if (newIds.has(id)) nameError = idRepeatedError(id);
			else restored.set(id, sameName.id);
		}
		// An edited ingredient keeps its id, so a taken name is what to say first.
		else if (edited && taken) nameError = nameExistsError(name);
		else if (existingIds.has(id))
			nameError = recipe && retry ? justAddedError(name) : idExistsError(id);
		else if (newIds.has(id)) nameError = idRepeatedError(id);
		else if (taken || nameIds.has(id)) nameError = nameExistsError(name);
		if (nameError) {
			// The name of a recipe's new ingredient is written in its lines; one just added needs no correction.
			const line = recipe?.ingredients.findIndex((l) => l.ingredient === id) ?? -1;
			if (!recipe) errors.push({ field: 'name', message: nameError });
			else if (line < 0 || justRestored || (retry && existingIds.has(id)))
				errors.push({ message: nameError });
			else
				errors.push({
					field: 'ingredients',
					entry: { number: line + 1, field: 'ingredient' },
					message: nameError
				});
		}
		newIds.add(id);
		names.add(name.toLowerCase());

		const choiceError = (field: string, message: string) =>
			errors.push(
				recipe
					? {
							field: 'new_ingredients',
							entry: { number: i + 1, field },
							message: `${name}: ${message}`
						}
					: { field, message }
			);
		for (const field of ['months', 'origin', 'allergens'] as const)
			if (repeats(d[field])) choiceError(field, repeatedChoiceError);
		const { allergens, noAllergens } = splitAllergens(d.allergens);
		if (noAllergens && allergens.length)
			choiceError('allergens', exclusiveChoiceError(noAllergensLabel));
	}
	if (errors.length) return { ok: false, errors };
	return {
		ok: true,
		rows: {
			recipes: recipe ? [recipeRow(recipe, restored, editing)] : [],
			ingredients: ingredients.map((d) => {
				const stored = restored.get(draftId(d));
				return stored ? { ...ingredientRow(d, stored), restores: true } : ingredientRow(d, edited);
			}),
			...(newEntries && { newEntries })
		}
	};
}
