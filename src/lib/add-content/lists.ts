import { completeEntriesError, idExistsError, noIdError } from '../labels.ts';
import { choicesOf } from './choices.ts';
import type { Choices } from './choices.ts';
import { addNewIngredient, emptyRecipeDraft, pendingIngredients } from './draft.ts';
import type { RecipeDraft } from './draft.ts';
import { checkAnswer, recipeFields } from './fields.ts';
import type { Field, Option } from './fields.ts';
import type { Draft } from './flow.ts';
import { idFromName } from './id.ts';
import { maxEntries } from './limits.ts';
import { pruneNewEntries } from './new-entries.ts';

/** The lists of a recipe, by the catalogue's keys. */
export type ListKey = 'ingredients' | 'steps';
/** The draft key of the groups answer of each list. */
export const groupedKey = { ingredients: 'lines_grouped', steps: 'steps_grouped' } as const;
export type Entry = Record<string, unknown>;

export const listFieldOf = (list: ListKey) => recipeFields.find((f) => f.key === list)!;
export const entriesOf = (draft: Draft, list: ListKey): Entry[] =>
	Array.isArray(draft[list]) ? (draft[list] as Entry[]) : [];
export const isGrouped = (draft: Draft, list: ListKey) => draft[groupedKey[list]] === true;
const newIngredientsOf = (draft: Draft) => (draft.new_ingredients ?? {}) as Record<string, string>;

/** The fields asked for an entry, in catalogue order: `unit` only with a quantity, `group` only grouped and then required. */
export const entryFieldsOf = (listField: Field, entry: Entry, grouped: boolean): Field[] =>
	listField.fields!.flatMap((f) =>
		f.key === 'group'
			? grouped
				? [{ ...f, required: true }]
				: []
			: f.key === 'unit' && entry.quantity === undefined
				? []
				: [f]
	);

/** The options of an entry field: those of its source, plus the registered new ingredients for `ingredient`. */
export const entryOptions = (
	f: Field,
	choices: Choices,
	newIngredients: Record<string, string>
): Option[] => [
	...choicesOf(f, choices),
	...(f.source === 'ingredients'
		? [
				...(choices.kept ?? []).map(({ id, name }) => ({ value: id, label: name })),
				...Object.entries(newIngredients).map(([value, label]) => ({ value, label }))
			]
		: [])
];

/** The core's error of one field of an entry; a blank text counts as missing. Without `choices` sources are not checked. */
export function entryFieldError(
	f: Field,
	entry: Entry,
	choices?: Choices,
	newIngredients: Record<string, string> = {}
) {
	const v = entry[f.key];
	const value = typeof v === 'string' ? v.trim() : v;
	return checkAnswer(f, value, choices ? entryOptions(f, choices, newIngredients) : f.options);
}

/** The first field of an entry missing or wrong, with its error, or `undefined` when it is complete. */
export function entryProblem(
	listField: Field,
	entry: Entry,
	grouped: boolean,
	choices?: Choices,
	newIngredients: Record<string, string> = {}
) {
	for (const field of entryFieldsOf(listField, entry, grouped)) {
		const error = entryFieldError(field, entry, choices, newIngredients);
		if (error) return { field, error };
	}
}

/** Why a list screen is not done: no entry, or an incomplete one; `undefined` when done. */
export function listProblem(listField: Field, draft: Draft, choices?: Choices) {
	const list = listField.key as ListKey;
	const entries = entriesOf(draft, list);
	if (!entries.length) return checkAnswer(listField, []);
	const problem = (e: Entry) =>
		entryProblem(listField, e, isGrouped(draft, list), choices, newIngredientsOf(draft));
	return entries.some(problem) ? completeEntriesError : undefined;
}

/** The core's recipe draft of a wizard draft. */
export const recipeOf = (draft: Draft) => ({ ...emptyRecipeDraft(), ...draft }) as RecipeDraft;

/** The answers of the new ingredients, by id (`ingredient_drafts`). */
export const draftsOf = (draft: Draft) => (draft.ingredient_drafts ?? {}) as Record<string, Draft>;
/** The answers of a new ingredient by id, without its name; `{}` when it has none. */
export const answersOf = (draft: Draft, id: string): Draft =>
	Object.hasOwn(draftsOf(draft), id) ? draftsOf(draft)[id] : {};

/** Drops the registered new ingredients no line uses, and the answers of those no longer registered. */
export function pruneNewIngredients(draft: Draft): Draft {
	if (!('new_ingredients' in draft) && !('ingredient_drafts' in draft)) return draft;
	const used = new Set(entriesOf(draft, 'ingredients').map((e) => e.ingredient));
	const kept = Object.entries(newIngredientsOf(draft)).filter(([id]) => used.has(id));
	const keptIds = new Set(kept.map(([id]) => id));
	const answers = Object.entries(draftsOf(draft)).filter(([id]) => keptIds.has(id));
	const { new_ingredients: _, ingredient_drafts: __, ...rest } = draft; // eslint-disable-line @typescript-eslint/no-unused-vars
	return {
		...rest,
		...(kept.length ? { new_ingredients: Object.fromEntries(kept) } : {}),
		...(answers.length ? { ingredient_drafts: Object.fromEntries(answers) } : {})
	};
}

/**
 * The ingredients that some line asks anew although the recipe has them deleted (`anew`): they are registered because
 * of those lines, not of the ones that keep the deleted ingredient under the same id.
 */
const askedAnew = (entries: Entry[]) =>
	new Set(entries.filter((e) => e.anew).map((e) => e.ingredient as string));

/** A new draft with the entries of a list (removed when empty), new ingredients and list entries pruned. */
function withList(draft: Draft, list: ListKey, entries: Entry[]): Draft {
	const { [list]: _, ...rest } = draft; // eslint-disable-line @typescript-eslint/no-unused-vars
	const next: Draft = entries.length ? { ...rest, [list]: entries } : rest;
	const still = askedAnew(entries);
	const dropped = [...askedAnew(entriesOf(draft, list))].filter((id) => !still.has(id));
	if (dropped.length)
		next.new_ingredients = Object.fromEntries(
			Object.entries(newIngredientsOf(next)).filter(([id]) => !dropped.includes(id))
		);
	return pruneNewEntries(pruneNewIngredients(next));
}

/**
 * Sets (or with `undefined` removes) a value of entry `number`, an existing one or `length + 1` to start one;
 * `undefined` for any other number. Removing the quantity removes the unit; an empty entry is removed. `anew` says
 * that the ingredient set restores a deleted one the recipe has (`askedAnew`).
 */
export function setEntryValue(
	draft: Draft,
	list: ListKey,
	number: number,
	key: string,
	value: unknown,
	anew?: boolean
): Draft | undefined {
	const entries = entriesOf(draft, list);
	const cap = Math.min(entries.length + 1, maxEntries);
	if (!Number.isInteger(number) || number < 1 || number > cap) return;
	const { [key]: _, ...entry } = entries[number - 1] ?? {}; // eslint-disable-line @typescript-eslint/no-unused-vars
	if (value !== undefined) entry[key] = value;
	if (key === 'ingredient') {
		delete entry.anew;
		if (anew) entry.anew = true;
	}
	if (key === 'quantity' && value === undefined) delete entry.unit;
	const empty = !Object.keys(entry).length;
	if (empty && number > entries.length) return draft;
	return withList(
		draft,
		list,
		empty ? entries.toSpliced(number - 1, 1) : entries.toSpliced(number - 1, 1, entry)
	);
}

export const removeEntry = (draft: Draft, list: ListKey, number: number) =>
	withList(draft, list, entriesOf(draft, list).toSpliced(number - 1, 1));

/** Swaps entry `number` with its neighbour up (-1) or down (1); unchanged at the ends. */
export function moveEntry(draft: Draft, list: ListKey, number: number, by: -1 | 1): Draft {
	const entries = entriesOf(draft, list);
	const i = number - 1;
	const j = i + by;
	if (i < 0 || i >= entries.length || j < 0 || j >= entries.length) return draft;
	return withList(draft, list, entries.with(i, entries[j]).with(j, entries[i]));
}

/** Stores the groups answer; `false` removes the groups typed in that list. */
export function setGrouped(draft: Draft, list: ListKey, grouped: boolean): Draft {
	const next = { ...draft, [groupedKey[list]]: grouped };
	if (grouped) return next;
	const entries = entriesOf(draft, list)
		.map(({ group: _, ...e }) => e) // eslint-disable-line @typescript-eslint/no-unused-vars
		.filter((e) => Object.keys(e).length);
	return withList(next, list, entries);
}

/**
 * The id of a typed ingredient name: an existing ingredient's, or a new one's with its `name`; an error without an id.
 * `held` is the ingredient the line has: a deleted one stays when its name is typed, and only there. The old name of
 * a renamed one is an error: a new ingredient would take the id its lines have.
 */
export function resolveIngredient(
	text: string,
	choices: Choices,
	held?: unknown
):
	| { value: string; name?: string; error?: undefined }
	| { value?: undefined; name?: undefined; error: string } {
	const name = text.trim();
	const id = idFromName(name);
	if (!id) return { error: noIdError };
	const kept = choices.kept?.find((c) => c.id === held && idFromName(c.name) === id);
	const existing =
		kept ?? choices.ingredients.find((c) => c.id === id || idFromName(c.name) === id);
	if (existing) return { value: existing.id };
	if (choices.kept?.some((c) => c.id === id && idFromName(c.name) !== id))
		return { error: idExistsError(id) };
	return { value: id, name };
}

/** Registers a new ingredient through the core, without mutating the draft. */
export function registerIngredient(draft: Draft, name: string): Draft {
	const recipe = { ...recipeOf(draft), new_ingredients: { ...newIngredientsOf(draft) } };
	addNewIngredient(recipe, name);
	return { ...draft, new_ingredients: recipe.new_ingredients };
}

/** The name of an ingredient id: the database's, a registered new one's, a deleted one's, or the id. */
export const ingredientName = (id: string, draft: Draft, choices: Choices) =>
	choices.ingredients.find((c) => c.id === id)?.name ??
	newIngredientsOf(draft)[id] ??
	choices.kept?.find((c) => c.id === id)?.name ??
	id;

/** Whether a line's ingredient is a deleted one that no new ingredient is going to restore. */
export const isMissingIngredient = (id: unknown, draft: Draft, choices: Choices) =>
	!isNewIngredient(id, draft, choices) && !!choices.kept?.some((c) => c.id === id);

/** Whether a line's ingredient is a registered new one. */
export const isNewIngredient = (id: unknown, draft: Draft, choices: Choices) =>
	typeof id === 'string' &&
	Object.hasOwn(newIngredientsOf(draft), id) &&
	!choices.ingredients.some((c) => c.id === id);

/**
 * The new ingredients to create after the recipe, in order of first use. Without `choices` the database is not
 * asked: the flow decides with the draft alone, the hub and the server pass the database's ingredients.
 */
export const pendingOf = (draft: Draft, choices?: Choices) =>
	pendingIngredients(recipeOf(draft), choices?.ingredients.map((c) => c.id) ?? [], []);
