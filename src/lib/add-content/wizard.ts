import { choicesOf } from './choices.ts';
import type { Choices } from './choices.ts';
import { checkAnswer, parseAnswer } from './fields.ts';
import type { Answer, Field, Option } from './fields.ts';
import type { Draft, Flow, Screen } from './flow.ts';
import { skippedAnswer } from '../labels.ts';

/** What an input holds: the typed text, or the values chosen in order. */
export type Input = string | string[];
type FieldScreen = Extract<Screen, { type: 'field' }>;

/** The input showing a draft value. */
export const toInput = (field: Field, value: unknown): Input =>
	field.kind === 'choices'
		? Array.isArray(value)
			? value.map(String)
			: []
		: value === undefined
			? ''
			: String(value);

/** The draft value of an input, or the core's Italian error. `options` are those of the field or its source. */
export function readAnswer(field: Field, input: Input, options: Option[]): Answer {
	if (typeof input === 'string') {
		const answer = parseAnswer(field, input);
		if (answer.error || field.kind !== 'choice' || !field.source) return answer;
		const error = checkAnswer(field, answer.value, options);
		return error ? { error } : answer;
	}
	const numeric = options.length > 0 && options.every((o) => typeof o.value === 'number');
	const value = numeric ? input.map(Number) : input;
	const error = checkAnswer(field, value, options);
	return error ? { error } : { value: value.length ? value : undefined };
}

/** A new draft with `key` set, or removed when `value` is undefined. */
export function commit(draft: Draft, field: Field, value: unknown): Draft {
	const { [field.key]: _old, ...rest } = draft; // eslint-disable-line @typescript-eslint/no-unused-vars
	return value === undefined ? rest : { ...rest, [field.key]: value };
}

/**
 * Leaves a field screen. `next`: a wrong input keeps the draft and gives the error. `back`: a valid input is
 * committed, a wrong one dropped; never refused.
 */
export function submit(
	screen: FieldScreen,
	draft: Draft,
	input: Input,
	choices: Choices,
	direction: 'next' | 'back'
): { draft: Draft; error?: string } {
	const answer = readAnswer(screen.field, input, choicesOf(screen.field, choices));
	if (answer.error !== undefined)
		return direction === 'next' ? { draft, error: answer.error } : { draft };
	return { draft: commit(draft, screen.field, answer.value) };
}

/** The answer written in Italian: option labels, the value, or a dash when skipped. */
function answerText(field: Field, value: unknown, choices: Choices) {
	if (value === undefined) return skippedAnswer;
	const options = choicesOf(field, choices);
	const label = (v: unknown) => options.find((o) => o.value === v)?.label ?? String(v);
	return [value].flat().map(label).join(', ');
}

/** One row per field screen: its question, the answer, the screen. */
export const summaryRows = (flow: Flow, draft: Draft, choices: Choices) =>
	flow.screens
		.filter((s): s is FieldScreen => s.type === 'field')
		.map((screen) => ({
			screen,
			label: screen.field.question,
			text: answerText(screen.field, draft[screen.field.key], choices)
		}));

/** The position of a screen among the question screens, and their count. */
export function progress(flow: Flow, screen: Screen) {
	const questions = flow.screens.filter((s) => s.type === 'field');
	return { index: questions.findIndex((s) => s.id === screen.id) + 1, total: questions.length };
}
