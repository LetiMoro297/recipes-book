import { choicesOf } from './choices.ts';
import type { Choices } from './choices.ts';
import { checkAnswer, ingredientFields, recipeFields } from './fields.ts';
import type { Field } from './fields.ts';

export type FlowKind = 'recipe' | 'ingredient';
/** The answers of a flow, keyed by the catalogue's keys. */
export type Draft = Record<string, unknown>;

/** A screen of the flow. A new type adds a member here, a case in `isDone` and a component in `screenComponents`. */
export type Screen =
	{ id: string; type: 'field'; field: Field } | { id: 'riepilogo'; type: 'summary' };
export type Flow = { kind: FlowKind; screens: Screen[] };

export const summaryId = 'riepilogo';

export const fieldsOf = (kind: FlowKind) => (kind === 'recipe' ? recipeFields : ingredientFields);

/** The screen of a catalogue field; a `list` has none in this flow. */
const screenOf = (field: Field): Screen[] =>
	field.kind === 'list' ? [] : [{ id: field.key, type: 'field', field }];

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
