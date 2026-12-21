import { choicesOf } from '../../add-content/choices.ts';
import type { Choices } from '../../add-content/choices.ts';
import { createdFields } from '../../add-content/created.ts';
import type { IngredientDraft, RecipeDraft } from '../../add-content/draft.ts';
import { pendingIngredients } from '../../add-content/draft.ts';
import { rightType } from '../../add-content/draft-store.ts';
import { checkAnswer, ingredientFields, recipeFields } from '../../add-content/fields.ts';
import type { Field } from '../../add-content/fields.ts';
import { idFromName } from '../../add-content/id.ts';
import { maxEntries, textLimitError } from '../../add-content/limits.ts';
import { entryProblem, listFieldOf } from '../../add-content/lists.ts';
import type { Entry, ListKey } from '../../add-content/lists.ts';
import type { PageError } from '../../add-content/page-error.ts';
import {
	chooseAnswerError,
	entryLabel,
	invalidDraftError,
	tooManyEntriesError,
	unitWithoutQuantityError,
	wrongTypeError
} from '../../labels.ts';
import { formatErrors } from '../content/errors.ts';
import type { CheckError, CheckResult } from './check.ts';
import type { SaveResult } from './save.ts';

type Refused = { ok: false; errors: PageError[] };
type FieldError = { field: string; message: string };

const refuse = (message = invalidDraftError): Refused => ({ ok: false, errors: [{ message }] });
const isRecord = (v: unknown): v is Record<string, unknown> =>
	typeof v === 'object' && v !== null && !Array.isArray(v);
const isBlank = (v: unknown) =>
	v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);

/** The object of an untrusted form value (JSON text); `undefined` when it is not a JSON object. Never throws. */
function objectOf(text: unknown): Record<string, unknown> | undefined {
	try {
		const value: unknown = JSON.parse(typeof text === 'string' ? text : '');
		return isRecord(value) ? value : undefined;
	} catch {
		return undefined;
	}
}

/**
 * The answers of `fields` in an untrusted object: only their keys, each of the right type, within the limits and
 * passing `checkAnswer` with the options of the database. A blank one is left out; each error names its field.
 */
function parseFields(fields: Field[], value: Record<string, unknown>, choices: Choices) {
	const draft: Record<string, unknown> = {};
	const errors: FieldError[] = [];
	for (const f of fields) {
		const v = Object.hasOwn(value, f.key) ? value[f.key] : undefined;
		const message = isBlank(v)
			? checkAnswer(f, undefined)
			: !rightType(f, v)
				? wrongTypeError
				: (typeof v === 'string' && textLimitError(v)) || checkAnswer(f, v, choicesOf(f, choices));
		if (message) errors.push({ field: f.key, message });
		else if (!isBlank(v)) draft[f.key] = v;
	}
	return { draft, errors };
}

/**
 * The ingredient draft of an untrusted form value (JSON text): only the catalogue's keys, each of the right type
 * and passing `checkAnswer` with the options of the database. Never throws.
 */
export function parseIngredientDraft(
	text: unknown,
	choices: Choices
): { ok: true; draft: IngredientDraft } | Refused {
	const value = objectOf(text);
	if (!value) return refuse();
	const { draft, errors } = parseFields(ingredientFields, value, choices);
	return errors.length ? { ok: false, errors } : { ok: true, draft: draft as IngredientDraft };
}

/**
 * The entries of a list with the catalogue's keys of the right type and within the limits; `undefined` when an
 * entry or a value is not (the draft is then refused). Their answers are checked later, by `entryProblem`.
 */
function entriesIn(list: ListKey, value: unknown, grouped: boolean): Entry[] | undefined {
	if (value === undefined || value === null) return [];
	if (!Array.isArray(value)) return undefined;
	const fields = listFieldOf(list).fields!;
	const entries: Entry[] = [];
	for (const item of value) {
		if (!isRecord(item)) return undefined;
		const entry: Entry = {};
		for (const f of fields) {
			const v = Object.hasOwn(item, f.key) ? item[f.key] : undefined;
			if (isBlank(v)) continue;
			if (!rightType(f, v) || (typeof v === 'string' && textLimitError(v))) return undefined;
			entry[f.key] = v;
		}
		if (!grouped) delete entry.group;
		entries.push(entry);
	}
	return entries;
}

/** A groups answer is a boolean: a missing one is not answered, another type is wrong. */
function groupsErrorOf(key: 'lines_grouped' | 'steps_grouped', v: unknown): FieldError | undefined {
	if (v === undefined || v === null) return { field: key, message: chooseAnswerError };
	return typeof v === 'boolean' ? undefined : { field: key, message: wrongTypeError };
}

/** The new ingredients of a recipe, id → name, each id the id of its name; `undefined` when one is not. */
function newIngredientsIn(value: unknown): Record<string, string> | undefined {
	if (value === undefined || value === null) return {};
	if (!isRecord(value) || Object.keys(value).length > maxEntries) return undefined;
	for (const [id, name] of Object.entries(value)) {
		if (typeof name !== 'string' || textLimitError(name) || idFromName(name) !== id)
			return undefined;
	}
	return value as Record<string, string>;
}

/** The first answer of an entry missing or wrong, with its field; a unit without a quantity is wrong at the quantity. */
function entryFault(
	list: ListKey,
	entry: Entry,
	grouped: boolean,
	choices: Choices,
	newIngredients: Record<string, string>
): { key: string; message: string } | undefined {
	if (entry.unit !== undefined && entry.quantity === undefined)
		return { key: 'quantity', message: unitWithoutQuantityError };
	const problem = entryProblem(listFieldOf(list), entry, grouped, choices, newIngredients);
	return problem && { key: problem.field.key, message: problem.error };
}

/** The errors of the entries of a list, each prefixed by the entry's name and linked to its field. */
function entryErrors(
	list: ListKey,
	entries: Entry[],
	grouped: boolean,
	choices: Choices,
	newIngredients: Record<string, string>
): PageError[] {
	const empty = entries.length ? undefined : checkAnswer(listFieldOf(list), []);
	if (empty) return [{ field: list, message: empty }];
	return entries.flatMap((entry, i) => {
		const number = i + 1;
		const fault = entryFault(list, entry, grouped, choices, newIngredients);
		return fault
			? [
					{
						field: list,
						entry: { number, field: fault.key },
						message: `${entryLabel(list, number)}: ${fault.message}`
					}
				]
			: [];
	});
}

/**
 * The recipe of an untrusted form value (JSON text), with the ingredients to create, as the server saves them: the
 * recipe's fields and groups answers, its new ingredients, every entry of its lists, each pending ingredient with
 * the answers of its draft. Errors are collected, except a structural problem, which answers alone. Never throws.
 */
export function parseRecipeDraft(
	text: unknown,
	choices: Choices
): { ok: true; draft: { recipe: RecipeDraft; ingredients: IngredientDraft[] } } | Refused {
	const value = objectOf(text);
	if (!value) return refuse();
	const newIngredients = newIngredientsIn(value.new_ingredients);
	if (!newIngredients) return refuse();
	const drafts = value.ingredient_drafts ?? {};
	if (!isRecord(drafts)) return refuse();
	const lines_grouped = value.lines_grouped === true;
	const steps_grouped = value.steps_grouped === true;
	const ingredients = entriesIn('ingredients', value.ingredients, lines_grouped);
	const steps = entriesIn('steps', value.steps, steps_grouped);
	if (!ingredients || !steps) return refuse();
	for (const [list, entries] of [
		['ingredients', ingredients],
		['steps', steps]
	] as const) {
		if (entries.length > maxEntries)
			return { ok: false, errors: [{ field: list, message: tooManyEntriesError }] };
	}

	const { draft: fields, errors: fieldErrors } = parseFields(
		recipeFields.filter((f) => f.kind !== 'list'),
		value,
		choices
	);
	const groupErrors = [
		groupsErrorOf('lines_grouped', value.lines_grouped),
		groupsErrorOf('steps_grouped', value.steps_grouped)
	].filter((e) => e !== undefined);
	const recipe = {
		...fields,
		ingredients,
		steps,
		lines_grouped,
		steps_grouped,
		new_ingredients: newIngredients
	} as RecipeDraft;

	const pendingDrafts: IngredientDraft[] = [];
	const pendingErrors: PageError[] = [];
	for (const [i, { id, name }] of pendingIngredients(
		recipe,
		choices.ingredients.map((c) => c.id),
		[]
	).entries()) {
		const answers = Object.hasOwn(drafts, id) ? drafts[id] : {};
		if (!isRecord(answers)) return refuse();
		const { draft, errors } = parseFields(createdFields, answers, choices);
		pendingErrors.push(
			...errors.map(({ field, message }) => ({
				field: 'new_ingredients',
				entry: { number: i + 1, field },
				message: `${name}: ${message}`
			}))
		);
		pendingDrafts.push({ ...draft, name } as IngredientDraft);
	}

	const errors: PageError[] = [
		...fieldErrors,
		...groupErrors,
		...entryErrors('ingredients', ingredients, lines_grouped, choices, newIngredients),
		...entryErrors('steps', steps, steps_grouped, choices, newIngredients),
		...pendingErrors
	];
	return errors.length
		? { ok: false, errors }
		: { ok: true, draft: { recipe, ingredients: pendingDrafts } };
}

/** The message of a check error on a new file; an answer of a pending ingredient links to its entry in the hub. */
function fileError(
	{ target, field, message }: CheckError,
	pending: { id: string; name: string }[]
): PageError {
	const number =
		target.kind === 'ingredient' ? pending.findIndex((p) => p.id === target.id) + 1 : 0;
	if (!number) return { field, message };
	const answer = createdFields.find((f) => f.key === field)?.key;
	return answer
		? { field: 'new_ingredients', entry: { number, field: answer }, message }
		: { message };
}

/**
 * The errors of a refused check or save, as the page shows them; the import's errors as `formatErrors` prints them.
 * `pending` are the recipe's ingredients to create, in order: an error on one of their files links to its entry.
 */
export function pageErrors(
	result: Extract<CheckResult, { ok: false }> | Extract<SaveResult, { ok: false }>,
	pending: { id: string; name: string }[] = []
): PageError[] {
	if ('contentErrors' in result)
		return [
			...result.errors.map((e) => fileError(e, pending)),
			...(result.contentErrors.length ? [{ message: formatErrors(result.contentErrors) }] : [])
		];
	return [
		{ message: result.message },
		...(result.errors?.length ? [{ message: formatErrors(result.errors) }] : [])
	];
}
