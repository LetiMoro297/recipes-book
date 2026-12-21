import { choicesOf } from './choices.ts';
import type { Choices } from './choices.ts';
import { createdFields, createdProblem } from './created.ts';
import { checkAnswer, ingredientFields, recipeFields } from './fields.ts';
import type { Field } from './fields.ts';
import {
	answersOf,
	entriesOf,
	entryFieldError,
	entryFieldsOf,
	groupedKey,
	isGrouped,
	listFieldOf,
	listProblem,
	pendingOf
} from './lists.ts';
import type { ListKey } from './lists.ts';

export type FlowKind = 'recipe' | 'ingredient';
/** The answers of a flow, keyed by the catalogue's keys. */
export type Draft = Record<string, unknown>;

/** The id of the screen that describes the new ingredients of a recipe. */
export const newIngredientsId = 'new_ingredients';
/** What an entry belongs to: a list of the recipe, or the new ingredients (their answers by position). */
export type EntryList = ListKey | typeof newIngredientsId;
/** The entry a field screen belongs to; such a screen is not part of the flow. */
export type EntryRef = { list: EntryList; number: number };

/** A screen of the flow. A new type adds a member here, a case in `isDone` and a component in `screenComponents`. */
export type Screen =
	| { id: string; type: 'field'; field: Field; entry?: EntryRef }
	| { id: string; type: 'groups'; list: ListKey }
	| { id: string; type: 'list'; field: Field }
	| { id: typeof newIngredientsId; type: 'create' }
	| { id: 'riepilogo'; type: 'summary' };
export type Flow = { kind: FlowKind; screens: Screen[] };
export type FieldScreen = Extract<Screen, { type: 'field' }>;
export type EntryScreen = FieldScreen & { entry: EntryRef };

export const summaryId = 'riepilogo';

export const fieldsOf = (kind: FlowKind) => (kind === 'recipe' ? recipeFields : ingredientFields);

/** The screens of a catalogue field: a `list` gets its groups question then its list screen. */
const screenOf = (field: Field): Screen[] => {
	if (field.kind !== 'list') return [{ id: field.key, type: 'field', field }];
	const list = field.key as ListKey;
	return [
		{ id: groupedKey[list], type: 'groups', list },
		{ id: field.key, type: 'list', field }
	];
};

/**
 * The screens of a kind, in the catalogue's order, then the summary. A recipe with a pending new ingredient has
 * the hub of the new ingredients before the summary.
 */
export const flowOf = (kind: FlowKind, draft: Draft = {}): Flow => ({
	kind,
	screens: [
		...fieldsOf(kind).flatMap(screenOf),
		...(kind === 'recipe' && pendingOf(draft).length
			? [{ id: newIngredientsId, type: 'create' } as const]
			: []),
		{ id: summaryId, type: 'summary' }
	]
});

export const screenById = (flow: Flow, id: string) => flow.screens.find((s) => s.id === id);

/** Whether a step address exists for a kind without a draft: the hub is in the recipe flow only with pending ingredients. */
export const hasScreen = (kind: FlowKind, id: string) =>
	(kind === 'recipe' && id === newIngredientsId) || !!screenById(flowOf(kind), id);

/** Whether an address segment is a list or the hub of the new ingredients: the lists an entry address can name. */
export const isEntryList = (id: string): id is EntryList =>
	id === newIngredientsId || Object.hasOwn(groupedKey, id);

const indexOf = (flow: Flow, screen: Screen) => flow.screens.findIndex((s) => s.id === screen.id);
export const nextScreen = (flow: Flow, screen: Screen): Screen | undefined =>
	flow.screens[indexOf(flow, screen) + 1];
export const previousScreen = (flow: Flow, screen: Screen): Screen | undefined => {
	const i = indexOf(flow, screen);
	return i > 0 ? flow.screens[i - 1] : undefined;
};

/** Whether a screen's answer is valid; without `choices` the options of a source are not checked. */
export function isDone(screen: Screen, draft: Draft, choices?: Choices) {
	switch (screen.type) {
		case 'field': {
			const { field } = screen;
			const options = choices ? choicesOf(field, choices) : field.options;
			return !checkAnswer(field, draft[field.key], options);
		}
		case 'groups':
			return typeof draft[screen.id] === 'boolean';
		case 'list':
			return !listProblem(screen.field, draft, choices);
		case 'create':
			return pendingOf(draft, choices).every((p) => !createdProblem(draft, p.id, choices));
		case 'summary':
			return true;
	}
}

/** The first screen not done, or the summary when all are. */
export const firstOpen = (flow: Flow, draft: Draft, choices?: Choices) =>
	flow.screens.find((s) => !isDone(s, draft, choices)) ?? flow.screens[flow.screens.length - 1];

/** Whether every screen before `screen` is done. */
export const reachable = (flow: Flow, screen: Screen, draft: Draft, choices: Choices) =>
	flow.screens.slice(0, indexOf(flow, screen)).every((s) => isDone(s, draft, choices));

/** The answers of an entry: a list's entry, or a new ingredient's answers by its position among the pending ones. */
const entryOf = (draft: Draft, { list, number }: EntryRef): Draft =>
	list === newIngredientsId
		? answersOf(draft, pendingOf(draft)[number - 1]?.id ?? '')
		: (entriesOf(draft, list)[number - 1] ?? {});
/** The fields asked for an entry: a list's as the draft has it, a new ingredient's all of them. */
const fieldsAsked = (draft: Draft, ref: EntryRef): Field[] =>
	ref.list === newIngredientsId
		? createdFields
		: entryFieldsOf(listFieldOf(ref.list), entryOf(draft, ref), isGrouped(draft, ref.list));

/**
 * The screen of field `key` of an entry: as asked with the draft, else the catalogue's field (the server knows no
 * draft); `undefined` when the list has no such field.
 */
export function entryScreen(
	list: EntryList,
	number: number,
	key: string,
	draft: Draft
): EntryScreen | undefined {
	const entry = { list, number };
	const field =
		fieldsAsked(draft, entry).find((f) => f.key === key) ??
		(list === newIngredientsId ? undefined : listFieldOf(list).fields!.find((f) => f.key === key));
	return field && { id: `${list}/${number}/${key}`, type: 'field', field, entry };
}

/** The screen after or before an entry screen with the draft: its next or previous field, or the list or hub screen. */
export function entryStep(
	flow: Flow,
	screen: EntryScreen,
	draft: Draft,
	direction: 'next' | 'back'
): Screen {
	const { list, number } = screen.entry;
	const fields = fieldsAsked(draft, screen.entry);
	const i = fields.findIndex((f) => f.key === screen.field.key);
	const to = i < 0 ? undefined : fields[i + (direction === 'next' ? 1 : -1)];
	return (to && entryScreen(list, number, to.key, draft)) ?? screenById(flow, list)!;
}

/**
 * Whether an entry screen can be reached: its list or hub screen is, the entry exists or is the next (a new
 * ingredient's position is at most the pending count), the field is asked and every earlier one is done.
 */
export function entryReachable(flow: Flow, screen: EntryScreen, draft: Draft, choices: Choices) {
	const { list, number } = screen.entry;
	const listScreen = screenById(flow, list);
	if (!listScreen || !reachable(flow, listScreen, draft, choices)) return false;
	const count =
		list === newIngredientsId
			? pendingOf(draft, choices).length
			: entriesOf(draft, list).length + 1;
	if (number > count) return false;
	const fields = fieldsAsked(draft, screen.entry);
	const i = fields.findIndex((f) => f.key === screen.field.key);
	const entry = entryOf(draft, screen.entry);
	const newIngredients = (draft.new_ingredients ?? {}) as Record<string, string>;
	return (
		i >= 0 && fields.slice(0, i).every((f) => !entryFieldError(f, entry, choices, newIngredients))
	);
}
