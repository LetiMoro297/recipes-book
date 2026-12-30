import { choicesOf } from '../../add-content/choices.ts';
import { isRecord } from '../../is-record.ts';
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
import {
	entrySources,
	readNewEntries,
	resolveEntry,
	usedEntries,
	withNewEntries
} from '../../add-content/new-entries.ts';
import type { EntrySource, NewEntries } from '../../add-content/new-entries.ts';
import type { PageError } from '../../add-content/page-error.ts';
import {
	chooseAnswerError,
	entryLabel,
	invalidDraftError,
	tooManyEntriesError,
	unitWithoutQuantityError,
	wrongTypeError
} from '../../labels.ts';

type Refused = { ok: false; errors: PageError[] };
type FieldError = { field: string; message: string };

const refuse = (message = invalidDraftError): Refused => ({ ok: false, errors: [{ message }] });
/** A text without the spaces around it: one of only spaces is then blank. */
const trimmed = (v: unknown) => (typeof v === 'string' ? v.trim() : v);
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

/** A record with one of its values renamed; anything else as it is. */
const renamed = (value: unknown, key: string, names: Map<unknown, string>) =>
	isRecord(value) && Object.hasOwn(value, key)
		? { ...value, [key]: names.get(value[key]) ?? value[key] }
		: value;

/**
 * Cleans the new list entries of a sent draft and resolves them against the stored ones: an equal entry is reused,
 * a taken id changed, and the answers that use them follow. `undefined` when an entry is malformed.
 */
function resolveNewEntries(sent: Record<string, unknown>, stored: Choices) {
	const { entries, ok } = readNewEntries(sent.new_entries);
	if (!ok) return;
	const added: NewEntries = {};
	const ids = Object.fromEntries(entrySources.map((s) => [s, new Map()])) as Record<
		EntrySource,
		Map<unknown, string>
	>;
	for (const source of entrySources) {
		for (const [id, { name, plural }] of Object.entries(entries[source] ?? {})) {
			const found = resolveEntry(source, name, withNewEntries(stored, { new_entries: added }));
			if (found.error !== undefined) return;
			ids[source].set(id, found.id);
			if (found.name !== undefined)
				(added[source] ??= {})[found.id] = { name: found.name, ...(plural && { plural }) };
		}
	}

	const value = renamed(renamed(sent, 'course', ids.courses), 'category', ids.categories) as Record<
		string,
		unknown
	>;
	const { tools, ingredients, ingredient_drafts: drafts } = value;
	if (Array.isArray(tools)) {
		const mapped = tools.map((t) => ids.tools.get(t) ?? t);
		// Two tools that become one are picked once; a repetition already sent stays, to be refused.
		value.tools = mapped.filter((t, i) => {
			const first = mapped.indexOf(t);
			return first === i || tools[first] === tools[i];
		});
	}
	if (Array.isArray(ingredients))
		value.ingredients = ingredients.map((l) => renamed(l, 'unit', ids.units));
	if (isRecord(drafts))
		value.ingredient_drafts = Object.fromEntries(
			Object.entries(drafts).map(([id, d]) => [id, renamed(d, 'category', ids.categories)])
		);
	return { value, added, choices: withNewEntries(stored, { new_entries: added }) };
}

/**
 * The answers of `fields` in an untrusted object: only their keys, each of the right type, within the limits and
 * passing `checkAnswer` with the options of the database. Texts are trimmed; a blank answer is left out; each error names its field.
 */
function parseFields(fields: Field[], value: Record<string, unknown>, choices: Choices) {
	const draft: Record<string, unknown> = {};
	const errors: FieldError[] = [];
	for (const f of fields) {
		const v = trimmed(Object.hasOwn(value, f.key) ? value[f.key] : undefined);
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
 * and passing `checkAnswer` with the options of the database and of its new entries, which are returned. Never
 * throws.
 */
export function parseIngredientDraft(
	text: unknown,
	stored: Choices
): { ok: true; draft: IngredientDraft; newEntries?: NewEntries } | Refused {
	const sent = objectOf(text);
	const resolved = sent && resolveNewEntries(sent, stored);
	if (!resolved) return refuse();
	const { value, added, choices } = resolved;
	const { draft, errors } = parseFields(ingredientFields, value, choices);
	if (errors.length) return { ok: false, errors };
	const newEntries = usedEntries({ ...draft, new_entries: added });
	return { ok: true, draft: draft as IngredientDraft, ...(newEntries && { newEntries }) };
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
			const v = trimmed(Object.hasOwn(item, f.key) ? item[f.key] : undefined);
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
	const names: [string, string][] = [];
	for (const [id, name] of Object.entries(value)) {
		if (typeof name !== 'string' || textLimitError(name) || idFromName(name) !== id)
			return undefined;
		names.push([id, name.trim()]);
	}
	return Object.fromEntries(names);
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
 * the answers of its draft, and the new list entries these use. Errors are collected, except a structural problem,
 * which answers alone. Never throws.
 */
export function parseRecipeDraft(
	text: unknown,
	stored: Choices
):
	| {
			ok: true;
			draft: { recipe: RecipeDraft; ingredients: IngredientDraft[]; newEntries?: NewEntries };
	  }
	| Refused {
	const sent = objectOf(text);
	const resolved = sent && resolveNewEntries(sent, stored);
	if (!resolved) return refuse();
	const { value, added, choices } = resolved;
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
	if (errors.length) return { ok: false, errors };
	const newEntries = usedEntries({
		...recipe,
		ingredient_drafts: { ...pendingDrafts },
		new_entries: added
	});
	return {
		ok: true,
		draft: { recipe, ingredients: pendingDrafts, ...(newEntries && { newEntries }) }
	};
}
