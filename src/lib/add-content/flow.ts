import { choicesOf } from './choices.ts';
import type { Choices } from './choices.ts';
import { checkAnswer, ingredientFields, recipeFields } from './fields.ts';
import type { Field } from './fields.ts';
import {
	entriesOf,
	entryFieldError,
	entryFieldsOf,
	groupedKey,
	isGrouped,
	listFieldOf,
	listProblem
} from './lists.ts';
import type { ListKey } from './lists.ts';

export type FlowKind = 'recipe' | 'ingredient';
/** The answers of a flow, keyed by the catalogue's keys. */
export type Draft = Record<string, unknown>;

/** The entry a field screen belongs to; such a screen is not part of the flow. */
export type EntryRef = { list: ListKey; number: number };

/** A screen of the flow. A new type adds a member here, a case in `isDone` and a component in `screenComponents`. */
export type Screen =
	| { id: string; type: 'field'; field: Field; entry?: EntryRef }
	| { id: string; type: 'groups'; list: ListKey }
	| { id: string; type: 'list'; field: Field }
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

/** The screens of a kind, in the catalogue's order, then the summary. The draft will decide conditional screens. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- the seam for screens that depend on the answers
export const flowOf = (kind: FlowKind, draft: Draft = {}): Flow => ({
	kind,
	screens: [...fieldsOf(kind).flatMap(screenOf), { id: summaryId, type: 'summary' }]
});

export const screenById = (flow: Flow, id: string) => flow.screens.find((s) => s.id === id);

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

const entryOf = (draft: Draft, { list, number }: EntryRef) =>
	entriesOf(draft, list)[number - 1] ?? {};
const fieldsAsked = (draft: Draft, ref: EntryRef) =>
	entryFieldsOf(listFieldOf(ref.list), entryOf(draft, ref), isGrouped(draft, ref.list));

/**
 * The screen of field `key` of an entry: as asked with the draft, else the catalogue's field (the server knows no
 * draft); `undefined` when the list has no such field.
 */
export function entryScreen(
	list: ListKey,
	number: number,
	key: string,
	draft: Draft
): EntryScreen | undefined {
	const entry = { list, number };
	const field =
		fieldsAsked(draft, entry).find((f) => f.key === key) ??
		listFieldOf(list).fields!.find((f) => f.key === key);
	return field && { id: `${list}/${number}/${key}`, type: 'field', field, entry };
}

/** The screen after or before an entry screen with the draft: its next or previous field, or the list screen. */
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

/** Whether an entry screen can be reached: its list screen is, the entry exists or is the next, the field is asked and every earlier one is done. */
export function entryReachable(flow: Flow, screen: EntryScreen, draft: Draft, choices: Choices) {
	const { list, number } = screen.entry;
	const listScreen = screenById(flow, list);
	if (!listScreen || !reachable(flow, listScreen, draft, choices)) return false;
	if (number > entriesOf(draft, list).length + 1) return false;
	const fields = fieldsAsked(draft, screen.entry);
	const i = fields.findIndex((f) => f.key === screen.field.key);
	const entry = entryOf(draft, screen.entry);
	const newIngredients = (draft.new_ingredients ?? {}) as Record<string, string>;
	return (
		i >= 0 && fields.slice(0, i).every((f) => !entryFieldError(f, entry, choices, newIngredients))
	);
}
