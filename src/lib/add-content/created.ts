import type { IngredientDraft } from './draft.ts';
import { choicesOf } from './choices.ts';
import type { Choices } from './choices.ts';
import { checkAnswer, ingredientFields } from './fields.ts';
import type { Field } from './fields.ts';
import type { Draft } from './flow.ts';
import { answersOf, draftsOf } from './lists.ts';

/** The questions of a created ingredient: the catalogue's, except the name, which the lines already fixed. */
export const createdFields: Field[] = ingredientFields.filter((f) => f.key !== 'name');

/** The first field of a created ingredient missing or wrong, with its error; `undefined` when it is described. */
export function createdProblem(draft: Draft, id: string, choices?: Choices) {
	const answers = answersOf(draft, id);
	for (const field of createdFields) {
		const error = checkAnswer(
			field,
			answers[field.key],
			choices ? choicesOf(field, choices) : field.options
		);
		if (error) return { field, error };
	}
}

/** A new draft with the answer `key` of new ingredient `id` set; `undefined` removes it, and an empty one is removed. */
export function setCreatedValue(draft: Draft, id: string, key: string, value: unknown): Draft {
	const { [id]: _old, ...others } = draftsOf(draft); // eslint-disable-line @typescript-eslint/no-unused-vars
	const answers = { ...answersOf(draft, id) };
	if (value === undefined) delete answers[key];
	else answers[key] = value;
	const drafts = Object.keys(answers).length ? { ...others, [id]: answers } : others;
	const { ingredient_drafts: _, ...rest } = draft; // eslint-disable-line @typescript-eslint/no-unused-vars
	return Object.keys(drafts).length ? { ...rest, ingredient_drafts: drafts } : rest;
}

/** The core's ingredient draft of a new ingredient: its answers, and its name from `new_ingredients`. */
export const ingredientDraftOf = (draft: Draft, id: string): IngredientDraft => ({
	...answersOf(draft, id),
	name: (draft.new_ingredients as Record<string, string> | undefined)?.[id]
});
